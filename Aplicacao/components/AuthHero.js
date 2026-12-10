import React from 'react';
import { View, Image, StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { COLOR_BG_MAIN, COLOR_PRIMARY_ORANGE } from '../styles/color';

const cacifosImg = require('../../Imagens/ImagemCacifos-Vetora.jpeg');

export default function AuthHero() {
  return (
    <View style={styles.container}>
      <Image
        source={cacifosImg}
        style={styles.heroImage}
        resizeMode="cover"
      />
      <View style={styles.curveOverlay} pointerEvents="none">
        <Svg width="100%" height="100%" viewBox="0 0 440 36">
          <Path
            d="M 0 6 Q 220 50 440 6 L 440 36 L 0 36 Z"
            fill={COLOR_BG_MAIN}
          />
          <Path
            d="M -2 6 Q 220 50 442 6"
            stroke={COLOR_PRIMARY_ORANGE}
            strokeWidth={4}
            fill="none"
          />
        </Svg>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    aspectRatio: 440 / 316,
    backgroundColor: COLOR_BG_MAIN,
    overflow: 'hidden',
    position: 'relative',
  },
  heroImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 4,
    width: '100%',
    height: '100%',
  },
  curveOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: -1,
    width: '100%',
    aspectRatio: 440 / 36,
  },
});
