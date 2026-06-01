import { useAudioPlayer } from 'expo-audio';

export function useSound() {
  const correctPlayer = useAudioPlayer(require('../assets/sounds/correct.wav'));
  const wrongPlayer = useAudioPlayer(require('../assets/sounds/wrong.wav'));

  function playCorrect() {
    correctPlayer.seekTo(0);
    correctPlayer.play();
  }

  function playWrong() {
    wrongPlayer.seekTo(0);
    wrongPlayer.play();
  }

  return { playCorrect, playWrong };
}
