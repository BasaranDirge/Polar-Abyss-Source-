// Malloy Botplay Script v2
// The script is sorted out to be closest to real input, while being automated
// F6 toggles botplay, enabled by default

import funkin.backend.system.Conductor;

var botplay = true;
var players = [];
var botTime = 0.0;

function addLine(line, id) {
	var held = [];

	for (i in 0...line.members.length)
		held[i] = -1e9;

	var hitNote = function(note) {
		if (
			!note.alive ||
			note.wasGoodHit ||
			note.tooLate ||
			note.avoid ||
			note.strumTime > botTime
		) return;

		// dont hit sustain pieces if the main note was missed
		if (
			note.isSustainNote &&
			(note.sustainParent == null || !note.sustainParent.wasGoodHit)
		) return;

		var lane = note.strumID;
		var holdUntil = botTime + 75;

		if (note.isSustainNote)
			holdUntil = Math.max(
				holdUntil,
				note.strumTime + note.sustainLength
			);

		// dont let another note shorten an existing hold
		held[lane] = Math.max(held[lane], holdUntil);

		// prevents lag from giving late ratings
		// this has a issue with a regression where it tells goodNoteHit()-
		// a fake time if the the game lags, which can cause issues with-
		// scripts that use it :O, i havent found a case but
		// it might be possible
		Conductor.songPosition = note.strumTime;
		goodNoteHit(line, note);
		Conductor.songPosition = botTime;
	};

	players[id] = {
		line: line,
		held: held,
		hitNote: hitNote
	};
}

function postCreate() {
	for (id in 0...strumLines.members.length) {
		var line = strumLines.members[id];

		if (line != null)
			addLine(line, id);
	}
}

function onInputUpdate(event) {
	if (!botplay || event.strumLine == null || event.strumLine.cpu)
		return;

	var player = players[event.strumLineID];

	// protects against a script replacing or moving strumlines
	if (player == null || player.line != event.strumLine)
		return;

	var time = Conductor.songPosition;

	for (i in 0...event.pressed.length) {
		event.pressed[i] =
			i < player.held.length && player.held[i] > time;

		event.justPressed[i] = false;
		event.justReleased[i] = false;
	}
}

function update(_) {
	if (FlxG.keys.justPressed.F6) {
		botplay = !botplay;

		if (botplay) {
			for (player in players) {
				if (player == null)
					continue;

				for (i in 0...player.held.length)
					player.held[i] = -1e9;
			}
		}

		trace("Botplay: " + (botplay ? "ON" : "OFF"));
	}

	if (
		!botplay ||
		paused ||
		endingSong ||
		startingSong ||
		!generatedMusic ||
		!startedCountdown ||
		inCutscene
	) return;

	botTime = Conductor.songPosition;

	for (player in players)
		if (player != null && !player.line.cpu)
			player.line.notes.forEach(player.hitNote);
}