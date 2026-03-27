// AI Clipart Generator Edge Function
// Purpose: Generate clipart-style images using OnSpace AI
// Input: { image: base64, style: string }
// Output: { imageUrl: string, fileName: string }

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Style-specific prompts for consistent AI generation
const STYLE_PROMPTS = {
  cartoon: 'Convert this image into a vibrant cartoon-style illustration with bold outlines, smooth shading, high detail, and Pixar-style character design. Maintain facial features and likeness.',
  anime: 'Transform this image into anime style with sharp expressive eyes, soft cel-shading, and Studio Ghibli inspired aesthetics. Keep face recognition accurate.',
  pixel_art: 'Convert this image into 16-bit pixel art style with retro game aesthetics, blocky shading, limited color palette, and recognizable facial features.',
  sketch: 'Create a detailed pencil sketch from this image with fine outlines, cross-hatching, minimal shading, artistic line work, maintaining portrait likeness.',
  flat: 'Transform into a flat vector illustration with minimal colors, geometric shapes, modern design, clean lines, and simplified facial features while keeping recognition.',
};

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Get OnSpace AI credentials
    const apiKey = Deno.env.get('ONSPACE_AI_API_KEY');
    const baseUrl = Deno.env.get('ONSPACE_AI_BASE_URL');
    
    if (!apiKey || !baseUrl) {
      throw new Error('OnSpace AI credentials not configured');
    }

    // Parse request
    const { image, style } = await req.json();
    
    if (!image || !style) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields: image, style' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!STYLE_PROMPTS[style as keyof typeof STYLE_PROMPTS]) {
      return new Response(
        JSON.stringify({ error: 'Invalid style. Must be one of: cartoon, anime, pixel_art, sketch, flat' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log(`Generating ${style} clipart...`);

    // Get user information from JWT (optional - for authenticated requests)
    const authHeader = req.headers.get('Authorization');
    const token = authHeader?.replace('Bearer ', '');
    
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: `Bearer ${token}` } } }
    );

    let userId = null;
    if (token) {
      const { data: { user } } = await supabaseClient.auth.getUser(token);
      userId = user?.id || null;
    }

    // Call OnSpace AI image generation API
    const aiResponse = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash-image',
        modalities: ['image', 'text'],
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'image_url',
                image_url: { url: image }
              },
              {
                type: 'text',
                text: STYLE_PROMPTS[style as keyof typeof STYLE_PROMPTS]
              }
            ]
          }
        ],
        image_config: {
          aspect_ratio: '1:1',
          image_size: '2K'
        }
      }),
    });

    if (!aiResponse.ok) {
      const errorText = await aiResponse.text();
      console.error('OnSpace AI Error:', errorText);
      throw new Error(`OnSpace AI: ${errorText}`);
    }

    const aiData = await aiResponse.json();
    const generatedImageUrl = aiData.choices?.[0]?.message?.images?.[0]?.image_url?.url;

    if (!generatedImageUrl) {
      throw new Error('No image generated from AI');
    }

    console.log('Image generated successfully');

    // Convert base64 to blob for storage
    const base64Data = generatedImageUrl.split(',')[1];
    const binaryData = Uint8Array.from(atob(base64Data), c => c.charCodeAt(0));
    const blob = new Blob([binaryData], { type: 'image/png' });

    // Upload to Supabase Storage
    const fileName = `${userId || 'anonymous'}/${crypto.randomUUID()}.png`;
    
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const { error: uploadError } = await supabaseAdmin.storage
      .from('clipart-images')
      .upload(fileName, blob, {
        contentType: 'image/png',
        cacheControl: '3600',
        upsert: false,
      });

    if (uploadError) {
      console.error('Storage upload error:', uploadError);
      throw new Error(`Storage: ${uploadError.message}`);
    }

    // Get public URL
    const { data: { publicUrl } } = supabaseAdmin.storage
      .from('clipart-images')
      .getPublicUrl(fileName);

    console.log('Image uploaded to storage:', publicUrl);

    // Save to database (optional - only if user is authenticated)
    if (userId) {
      const { error: dbError } = await supabaseAdmin
        .from('clipart_images')
        .insert({
          user_id: userId,
          style,
          image_url: publicUrl,
          file_name: fileName,
          prompt: STYLE_PROMPTS[style as keyof typeof STYLE_PROMPTS],
        });

      if (dbError) {
        console.error('Database insert error:', dbError);
        // Non-critical error - don't fail the request
      }
    }

    return new Response(
      JSON.stringify({ 
        imageUrl: publicUrl,
        fileName,
        style 
      }),
      { 
        status: 200, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );

  } catch (error) {
    console.error('Generation error:', error);
    return new Response(
      JSON.stringify({ 
        error: error instanceof Error ? error.message : 'Unknown error occurred' 
      }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
});
