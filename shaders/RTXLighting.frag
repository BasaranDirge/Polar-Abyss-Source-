#pragma header
https:github.com/jamieowen/glsl-blend !!!!
float blendOverlay(float base, float blend) {
	return base<0.5?(2.0*base*blend):(1.0-2.0*(1.0-base)*(1.0-blend));
}
vec3 blendOverlay(vec3 base, vec3 blend) {
	return vec3(blendOverlay(base.r,blend.r),blendOverlay(base.g,blend.g),blendOverlay(base.b,blend.b));
}
vec3 blendOverlay(vec3 base, vec3 blend, float opacity) {
	return (blendOverlay(base, blend) * opacity + base * (1.0 - opacity));
}
float blendColorDodge(float base, float blend) {
	return (blend==1.0)?blend:min(base/(1.0-blend),1.0);
}

vec3 blendColorDodge(vec3 base, vec3 blend) {
	return vec3(blendColorDodge(base.r,blend.r),blendColorDodge(base.g,blend.g),blendColorDodge(base.b,blend.b));
}

vec3 blendColorDodge(vec3 base, vec3 blend, float opacity) {
	return (blendColorDodge(base, blend) * opacity + base * (1.0 - opacity));
}

float blendLighten(float base, float blend) {
	return max(blend,base);
}
vec3 blendLighten(vec3 base, vec3 blend) {
	return vec3(blendLighten(base.r,blend.r),blendLighten(base.g,blend.g),blendLighten(base.b,blend.b));
}
vec3 blendLighten(vec3 base, vec3 blend, float opacity) {
	return (blendLighten(base, blend) * opacity + base * (1.0 - opacity));
}

vec3 blendMultiply(vec3 base, vec3 blend) {
	return base*blend;
}
vec3 blendMultiply(vec3 base, vec3 blend, float opacity) {
	return (blendMultiply(base, blend) * opacity + base * (1.0 - opacity));
}

float inv(float val)
{
    return (0.0 - val) + 1.0;
}

Shader by TheZoroForce240
uniform vec4 overlayColor;
uniform vec4 satinColor;
uniform vec4 innerShadowColor;
uniform float innerShadowAngle;
uniform float innerShadowDistance;
uniform float layernumbers;
uniform float layerseparation;

uniform float hue;
uniform float saturation;
uniform float brightness;
uniform float contrast;

vec3 applyHue(vec3 aColor, float aHue)
{
	float angle = radians(aHue);
	vec3 k = vec3(0.57735, 0.57735, 0.57735);
	float cosAngle = cos(angle);
	return aColor * cosAngle + cross(k, aColor) * sin(angle) + k * dot(k, aColor) * (1.0 - cosAngle);
}

vec3 applyHSBCEffect(vec3 color)
{
	color = clamp(color + ((brightness) / 255.0), 0.0, 1.0);
	color = applyHue(color, hue);
	color = clamp((color - 0.5) * (1.0 + ((contrast) / 255.0)) + 0.5, 0.0, 1.0);
	vec3 intensity = vec3(dot(color, vec3(0.30980392156, 0.60784313725, 0.08235294117)));
	color = clamp(mix(intensity, color, (1.0 + (saturation / 100.0))), 0.0, 1.0);
	return color;
}

float SAMPLEDIST = layernumbers;	
void main()
{   
    vec2 uv = openfl_TextureCoordv.xy;
    vec4 spritecolor = flixel_texture2D(bitmap, uv);
    
     ONLY apply effects to the actual sprite (ignores the transparent background)
    if (spritecolor.a > 0.001) 
    {
         1. Un-premultiply to get "straight" colors for accurate blending
        spritecolor.rgb /= spritecolor.a;
        
        vec3 originalRGB = spritecolor.rgb;
        vec3 huedRGB = applyHSBCEffect(originalRGB);
        
         2. Apply Satin to both versions
        huedRGB = blendMultiply(huedRGB, satinColor.rgb, satinColor.a);
        originalRGB = blendMultiply(originalRGB, satinColor.rgb, satinColor.a);

         3. Inner Shadow Calculation
        vec2 resFactor = layerseparation / openfl_TextureSize.xy;
        float offsetX = cos(innerShadowAngle);
        float offsetY = sin(innerShadowAngle);
        vec2 distMult = (innerShadowDistance * resFactor) / SAMPLEDIST;

        float totalShadow = 0.0;
        for (int i = 0; i < int(SAMPLEDIST); i++) 
        {
            vec2 sampleUV = uv + vec2(offsetX * (distMult.x * float(i)), offsetY * (distMult.y * float(i)));
            vec4 col = texture2D(bitmap, sampleUV);
            float smoothedAlpha = smoothstep(0.0, 0.2, col.a);
            
            totalShadow += inv(smoothedAlpha);
        }
        
        totalShadow /= SAMPLEDIST; 
        float finalShadowOpacity = innerShadowColor.a * totalShadow;

         4. Protect the black outlines (Luminance Mask)
         Measure the visual brightness of the original pixel (0.0 is black, 1.0 is white)
        float luma = dot(originalRGB, vec3(0.299, 0.587, 0.114));
        
         Create a mask: 0.0 on black lines, 1.0 on colors
         (You can lower the 0.15 if it accidentally masks out dark colors like dark blue pants)
        float outlineMask = smoothstep(0.0, 0.15, luma);
        
         Multiply our shadow opacity by this outline mask
        float maskedOpacity = finalShadowOpacity * outlineMask;

         Apply Inner Shadow as a solid color, but respecting the mask
        spritecolor.rgb = mix(huedRGB, innerShadowColor.rgb, maskedOpacity);
        
         5. Apply Final Overlay
        spritecolor.rgb = blendLighten(spritecolor.rgb, overlayColor.rgb, overlayColor.a);
        
         6. Re-premultiply by alpha before outputting to the screen
        spritecolor.rgb *= spritecolor.a;
    }
    
    gl_FragColor = spritecolor;
}