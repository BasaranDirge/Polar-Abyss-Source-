#pragma header
#pragma format R8G8B8A8_SRGB

uniform float lossless_level;
uniform vec2 blockSize;
uniform float resolution_ratio;

/*
	Hello, this is HEIHUA.
	This shader collection creates a retro/vintage visual effect with:
	* Color reduction and quantization
	* Resolution downscaling
	* YUV 4:2:0 chroma subsampling simulation
	* Aged color palette emulation
	* Edge sharpening for that "crunchy" retro look
	* Performance optimization through resolution control

	This effect pipeline consists of 5 specialized shaders:
	* lowquality_0_reduce.frag: Core processing - color reduction & YUV conversion
	* lowquality_1_rgb.frag: YUV to RGB conversion with color adjustment
	* lowquality_2_sharpen.frag: Edge enhancement and detail sharpening
	* lowquality_3_blockEffect.frag: Compression artifact simulation
	* lowquality_4_amplification.frag: Final output scaling

	You can experiment by disabling individual shaders (except the core reduce and amplification stages)
	to see how each contributes to the overall retro aesthetic.

	Note: The blockEffect shader intentionally creates subtle compression artifacts
	to mimic the "chunkiness" of heavily compressed vintage video.

	PS: Please preserve these notes for future reference --- HEIHUA.
*/

const vec3 LUMA_COEFF = vec3(0.299, 0.587, 0.114);

float random(vec2 st) {
  return fract(sin(dot(st.xy, vec2(12.9898, 78.233))) * 43758.5453123);
}

float colorDistanceLuma(vec3 rgb1, vec3 rgb2) {
	float luma1 = dot(rgb1, LUMA_COEFF);
	float luma2 = dot(rgb2, LUMA_COEFF);
	float lumaDiff = abs(luma1 - luma2);

	vec3 chromaDiff = abs(rgb1 - rgb2);
	float maxChromaDiff = max(max(chromaDiff.r, chromaDiff.g), chromaDiff.b);
	
	return lumaDiff * 0.75 + maxChromaDiff * 0.25;
}

vec3 addCompressionNoise(vec3 color, vec2 uv, vec2 blockPos, float distanceLuma) {
	float quantizationLevels = clamp(distanceLuma * 100.0, 48.0, 96.0);
	vec3 quantizedColor = floor(color * quantizationLevels) / quantizationLevels;

	return quantizedColor;
}

void main()
{
	float textureScale = openfl_TextureSize.y / resolution_ratio;
	vec2 uv = openfl_TextureCoordv * textureScale;
	
	if (all(lessThanEqual(uv, vec2(1.0)))) {
		vec2 blockPos = floor(openfl_TextureCoordv * openfl_TextureSize / blockSize) / openfl_TextureSize * blockSize;
		
		vec3 colorBlock1 = texture2D(bitmap, blockPos + vec2(-0.5, 0.5) / openfl_TextureSize).rgb;
		vec3 colorBlock2 = texture2D(bitmap, blockPos + vec2(-0.5 + blockSize.x, 0.5) / openfl_TextureSize).rgb;
		vec3 colorBlock3 = texture2D(bitmap, blockPos + vec2(-0.5, 0.5 + blockSize.y) / openfl_TextureSize).rgb;
		vec3 colorBlock4 = texture2D(bitmap, blockPos + vec2(-0.5 + blockSize.x, 0.5 + blockSize.y) / openfl_TextureSize).rgb;
		
		vec2 fuv = (openfl_TextureCoordv * openfl_TextureSize - blockPos * openfl_TextureSize) / blockSize;

		vec3 colorBlock = mix(
			mix(colorBlock1, colorBlock2, fuv.x),
			mix(colorBlock3, colorBlock4, fuv.x), fuv.y
		);

		vec4 color = texture2D(bitmap, openfl_TextureCoordv);

		float distanceLuma = colorDistanceLuma(color.rgb, colorBlock1 * 0.25 + colorBlock2 * 0.25 + colorBlock3 * 0.25 + colorBlock4 * 0.25);
		vec3 finalColor = mix(colorBlock * 0.7 + colorBlock1 * 0.075 + colorBlock2 * 0.075 + colorBlock3 * 0.075 + colorBlock4 * 0.075, color.rgb, clamp(distanceLuma * 25.0, 0.0, 1.0));
		
		vec2 pixelUV = openfl_TextureCoordv;
		finalColor = addCompressionNoise(finalColor, pixelUV, blockPos, distanceLuma * 750.0);
		
		gl_FragColor = vec4(finalColor, color.a);
	}
}