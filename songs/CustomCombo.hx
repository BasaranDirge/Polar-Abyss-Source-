import flixel.util.FlxSort;
import flixel.group.FlxTypedGroup;

var ratingGrp:FlxTypedGroup<FlxSprite>;
var ratingX:Float = null;
var ratingY:Float = null;
var numOffsetX:Float = 0;
var numOffsetY:Float = 40;

function postCreate() {
	ratingGrp = new FlxTypedGroup<FlxSprite>();
	ratingGrp.cameras = [camHUD];
	add(ratingGrp);

	if (ratingX == null) ratingX = FlxG.width * 0.5 + 10;
	if (ratingY == null) ratingY = FlxG.height * 0.5 - 270;
}

function onPlayerHit(e) {
	if (e.note.isSustainNote) return;

	e.showRating = false;

	var pre:String = e != null ? e.ratingPrefix : "game/score/";
	var suf:String = e != null ? e.ratingSuffix : "";
	var scale:Float = e != null ? e.ratingScale : 0.7;

	var rating:FlxSprite = new FlxSprite(ratingX, ratingY);
	CoolUtil.loadAnimatedGraphic(rating, Paths.image(pre + e.rating + suf));
	rating.scale.set(scale * 0.75, scale * 0.75);
	if (e != null) rating.antialiasing = e.ratingAntialiasing;
	rating.updateHitbox();
	rating.x -= rating.width / 2;
	rating.y -= rating.height / 2;
	ratingGrp.add(rating);

	FlxTween.tween(rating.scale, {x: scale * 0.6, y: scale * 0.6}, 0.7, {ease: FlxEase.cubeOut});
	FlxTween.tween(rating, {alpha: 0}, 0.2, {startDelay: 0.5, onComplete: function(tween:FlxTween) {rating.kill();}});

	var separatedScore:String = CoolUtil.addZeros(Std.string(combo + 1), 3);
	for (i in 0...separatedScore.length) {
		var numScore:FlxSprite = new FlxSprite(ratingX - 23 * i + numOffsetX, ratingY + numOffsetY);
		CoolUtil.loadAnimatedGraphic(numScore, Paths.image(pre + 'num' + separatedScore.charAt(separatedScore.length - i - 1) + suf));
		if (e != null) {
			numScore.antialiasing = e.numAntialiasing;
			numScore.scale.set(e.numScale * 0.6, e.numScale * 0.6);
		}
		numScore.updateHitbox();
		ratingGrp.add(numScore);

		FlxTween.tween(numScore.scale, {x: e.numScale * 0.5, y: e.numScale * 0.5}, 0.4, {ease: FlxEase.cubeOut});
		FlxTween.tween(numScore, {alpha: 0}, 0.2, {onComplete: function(tween:FlxTween) {numScore.kill();}, startDelay: 0.5});
	}
}