var reduce:CustomShader = new CustomShader('lowquality_0_reduce');
var rgb:CustomShader = new CustomShader('lowquality_1_rgb');
var sharpen:CustomShader = new CustomShader('lowquality_2_sharpen');
var blockeffect:CustomShader = new CustomShader('lowquality_3_blockEffect');
var amplification:CustomShader = new CustomShader('lowquality_4_amplification');

var color_radius = 2;
reduce.blur_radius = 1;
reduce.color_radius = color_radius;
reduce.color_radius_radius = color_radius * 3;

rgb.color_radius = color_radius;

sharpen.sharpen = 0.4;

blockeffect.blockSize = [8, 8];
blockeffect.lossless_level = 50;

var resolution_ratio = 540;
reduce.resolution_ratio = resolution_ratio;
rgb.resolution_ratio = resolution_ratio;
sharpen.resolution_ratio = resolution_ratio;
blockeffect.resolution_ratio = resolution_ratio;
amplification.resolution_ratio = resolution_ratio;

FlxG.game.addShader(reduce);
FlxG.game.addShader(rgb);
FlxG.game.addShader(sharpen);
FlxG.game.addShader(blockeffect);
FlxG.game.addShader(amplification);


function destroy()
{
    FlxG.game.removeShader(reduce);
  FlxG.game.removeShader(rgb);
  FlxG.game.removeShader(sharpen);
  FlxG.game.removeShader(blockeffect);
  FlxG.game.removeShader(amplification);
} 
