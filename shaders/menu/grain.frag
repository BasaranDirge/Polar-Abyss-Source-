// Automatically converted with https://github.com/TheLeerName/ShadertoyToFlixel

#pragma header

#define iResolution vec3(openfl_TextureSize, 0.)
uniform float iTime;
#define iChannel0 bitmap
#define texture flixel_texture2D

// end of ShadertoyToFlixel header

float rand(vec2 uv, float t) {
    return fract(sin(dot(uv, vec2(1225.6548, 321.8942))) * 4251.4865 + t);
}

void mainImage(out vec4 color, vec2 coord) {
    vec2 ps = vec2(1.0) / iResolution.xy;
    vec2 uv = coord * ps;
    
    float scale = 50.0;
    scale *= 200.0 * ps.x * 2.0;
    
    vec2 offset = (rand(uv, iTime)+(sin(iTime*0.5)*0.25)-0.5) * ps * scale;
    
    vec3 noise = texture(iChannel0, uv + offset).rgb;
    color = texture(iChannel0, uv);
    
    float amount = 10.;
    amount = 250.0 * ps.y;
    
    color.rgb = mix(color.rgb, noise, amount);
}

void main() {
	mainImage(gl_FragColor, openfl_TextureCoordv*openfl_TextureSize);
}