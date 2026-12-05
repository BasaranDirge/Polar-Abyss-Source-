//
var canSkip:Bool = false;
var batshit:Array<Float> = [];
function update() {
    if (FlxG.keys.justPressed.BACKSPACE && canSkip){
        skip();
    }
}

function postCreate() {
    calcFirstNote();
}

function onSongStart() {
    canSkip = true;
}

function calcFirstNote() {
    for (num => strum in strumLines.members){
        for (note in strum.notes){
            batshit[num] = note.strumTime;     
        }
    }

    batshit.sort(function(a:Float, b:Float) {
        return a - b;
    });
}

function skip() {
    canSkip = false;
    for (strumLine in strumLines)
        if (strumLine.vocals != null) strumLine.vocals.time = batshit[0] - (batshit[0] * 0.05);
    
    inst.time = batshit[0] - (batshit[0] * 0.05);

    CoolUtil.playMenuSFX(1,1);
}
//hi