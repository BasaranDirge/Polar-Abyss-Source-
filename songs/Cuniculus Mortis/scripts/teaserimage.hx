import flixel.math.FlxMath;
import flixel.util.FlxAxes;
var image:FlxSprite;
var songstart:Bool = false;
var songsend:Bool = false;
function onCountdown(e) {
    e.cancel();
}
function postCreate() {
    image = new FlxSprite(-2999, -700).loadGraphic(Paths.image('bonus/teaser'));
    image.cameras = [camHUD];
    image.scale.x = 0.3;
    image.scale.y = 0.3;
    insert(members.indexOf(iconP1), image);

}

function stepHit(curStep:Int){
    switch(curStep){
        case 512:
            FlxTween.tween(image , {x: -400}, 2, {ease: FlxEase.expoOut});
            new FlxTimer().start(6, function(tmr:FlxTimer)
                {
                    FlxTween.tween(image , {x: 1700}, 3, {ease: FlxEase.expoIn});
                });
    }
}
