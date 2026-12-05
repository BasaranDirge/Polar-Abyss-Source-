#pragma header
#pragma format R8G8B8A8_SRGB

uniform float sharpen;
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

const mat3 YUVFromRGB = mat3(
	0.299, -0.14713, 0.615,
	0.587, -0.28886, -0.51499,
	0.114, 0.436, -0.10001
);

const mat3 RGBFromYUV = mat3(
	1.0, 1.0, 1.0,
	0.0, -0.39465, 2.03211,
	1.13983, -0.58060, 0.0
);

float extractLuma(vec3 c)
{
	return dot(c, vec3(0.299, 0.587, 0.114));
}

vec4 texture(vec2 uv)
{
	if (all(lessThanEqual(uv, vec2(1.0)))) return texture2D(bitmap, uv);
}

void main()
{
	float textureScale = openfl_TextureSize.y / resolution_ratio;
	vec2 uv = openfl_TextureCoordv * textureScale;
	
	if (all(lessThanEqual(uv, vec2(1.0)))) {
		vec4 s = texture2D(bitmap, openfl_TextureCoordv);
		vec3 yuv = YUVFromRGB * s.rgb;

		vec2 imgSize = openfl_TextureSize * 0.4;
		float accumY = 0.0;

		int j = 0;
		for (int i = -1; i <= 0; ++i) {
			vec2 offset = vec2(i, j) / imgSize;
			float s = extractLuma(texture(openfl_TextureCoordv + offset).rgb);
			accumY += s * (5.0 - min(float(i * i + j * j), 1.0) * 10.0);
		}

		for (int i = -1; i <= 0; ++i) {
			vec2 offset = vec2(i, j) / imgSize;
			float s = 1.0 - extractLuma(texture(openfl_TextureCoordv).rgb);
			accumY += s * (20.0 - min(float(i * i + j * j), 1.0) * 40.0);
		}

		accumY /= 5.0;
		float a = accumY;
		accumY = (accumY * sharpen + yuv.x);

		gl_FragColor = vec4(RGBFromYUV * vec3(accumY, yuv.y, yuv.z), s.a + clamp(a, 0.0, 1.0));
	}
}