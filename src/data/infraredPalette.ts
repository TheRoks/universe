// Sampled from the shared NASA GIBS clean longwave infrared legend at evenly spaced temperatures.
// https://gibs.earthdata.nasa.gov/legends/Clean_Longwave_Infrared_Window_Band_H.png
const colors = [
  '#7f007f', '#a52696', '#bf40a5', '#d959b4', '#f272c3', '#cccccc', '#9b9b9b', '#666666', '#363636', '#1a0000',
  '#4d0000', '#800000', '#cc0000', '#ff0000', '#ff3300', '#ff6600', '#ffb300', '#ffe600', '#e6ff00', '#b3ff00',
  '#66ff00', '#33ff00', '#00ff00', '#00d413', '#009530', '#006a43', '#004056', '#000073', '#000d7a', '#002688',
  '#004096', '#0066ab', '#0080b9', '#0099c7', '#00b2d5', '#00d9ea', '#00f2f8', '#c5c5c5', '#bdbdbd', '#b8b8b8',
  '#b3b3b3', '#aeaeae', '#a6a6a6', '#a1a1a1', '#9c9c9c', '#969696', '#8f8f8f', '#8a8a8a', '#848484', '#7f7f7f',
  '#777777', '#727272', '#6d6d6d', '#656565', '#606060', '#5b5b5b', '#565656', '#4e4e4e', '#494949', '#444444',
  '#3e3e3e', '#373737', '#323232', '#2c2c2c', '#252525', '#1f1f1f', '#1a1a1a', '#151515', '#0d0d0d', '#080808',
  '#030303', '#000000',
];

export const infraredGradient = 'linear-gradient(90deg, ' + colors.join(', ') + ')';
