/**
 * @typedef {'shuffle'|'deal'|'flip-faceup'|'flip-facedown'|'party-blower'} SoundID
 */
/**
 * @typedef {object} Sound
 * @property {string[]} files
 * @property {number} [volume]
 * @property {number} [varyPitch] a number between 0 and 1 (ideally no more than 0.5)
 *      indicating an amount to randomly vary the pitch
 */

/**
 * A collection of pre-configured sounds.
 * @type {Record<string, Sound>}
 */
const SOUNDS = {
  'shuffle': {files:['shuffle-1.mp3', 'shuffle-2.mp3'], varyPitch:0.02},
  'deal': {files:['deal-1.mp3', 'deal-2.mp3'], varyPitch:0.05},
  'flip-faceup': {files:['deal-2.mp3'], varyPitch:0.05},
  'flip-facedown': {files:['deal-1.mp3'], varyPitch:0.05},
  'party-blower': {files:['party-blower-1.mp3'], volume:0.25, varyPitch:0.02},
  'game-over': {files:['wompwompwompwomp.mp3'], volume:0.25, varyPitch:0},
};

/**
 * Plays an audio file.
 * @param {string} name an audio file, inside the `/public/audio` directory
 * @param {number} [volume]
 * @param {number} [playbackRate]
 * @returns {Promise<void>}
 */
export function playAudio(name, volume=1, playbackRate=1) {
  if (name in SOUNDS) name = SOUNDS[name].pickRandom();
  const audio = new Audio('/audio/' + name);
  audio.preservesPitch = false;
  audio.volume = volume;
  audio.playbackRate = playbackRate;
  return audio.play();
}

/**
 * Plays a pre-configured sound.
 * @param {SoundID} id
 * @param {number} [volume]
 * @returns {Promise<void>}
 */
export function playSound(id, volume=1) {
  const sound = SOUNDS[id];
  if (sound.volume) volume *= sound.volume;
  let playbackRate = 1;
  if (sound.varyPitch) {
    playbackRate += (Math.random() - 0.5) * 2 * sound.varyPitch;
  }
  return playAudio(sound.files.pickRandom(), volume, playbackRate);
}
