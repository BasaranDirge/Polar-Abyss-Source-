var currentSong = PlayState.instance.SONG.meta.name.toLowerCase();

function create(){
  if (currentSong != 'Regina Interfectrix') {introLength = 1; trace('not lyric song');}
    
}

function onCountdown(event:CountdownEvent) event.cancel();
function onStrumCreation(_) _.__doAnimation = false;