/** Compact 32-step (4-bar) minimalist 8-bit hooks for CH-05 vinyl albums (index matches albums/data.ts). */

/** [bpm, dutyIdx (0=.125,1=.25,2=.5), percPreset (0=beat,1=sparse), lead, bass] */
export type VinylTuple = readonly [number, 0 | 1 | 2, 0 | 1, string, string]

export const VINYL_TRACKS: readonly VinylTuple[] = [
  [94, 0, 0, '0S2S4V6S8N:O]S@SBVDSFRHQkS', 'P;47X;a;D<i;'], // 0: Gnat
  [126, 1, 0, '0Y2Y4]6[8Y:T@_B_DbFaH_JY', '054<85<<@:DAH<L7'], // 1: Houdini
  [123, 1, 1, 'PX4`6e:^<[aXDaFVJ`L^', 'P4X9a7i4'], // 2: Poor Thang
  [100, 1, 0, '0R2VTc8a:^<V>a@Vc^HcJaL^N[', 'P7X<a3i<'], // 3: a m a r i
  [140, 0, 0, '0Y2T4T6P8T:P<O@RBRDTFPiT', 'P5X5a=i5'], // 4: THAT'S A JOKE
  [129, 0, 1, '0W2T4T6T:V<W@WBTDTFPHVJWLT', 'P<88<<a<H7L5'], // 5: CAREFUL
  [100, 2, 1, 'PU4U6WXPaUDSFPiXLP', 'P94;X=<@a9D;i=L@'], // 6: 1-800-273-8255
  [94, 1, 0, '0Z2Z4Z6R8Z:Z<R@ZBZDUFRHZJXLU', 'P2X2a2i3'], // 7: Mission Control
  [136, 0, 0, '0W2R4P6_8_:f<_@_BdDYF_HTk_', '0325486:8:>:@3B5D7F:H:N:'], // 8: Country Country
  [144, 1, 0, '0]2]4U6b8_:W<]>X@WBPDUFUHZJW', 'P1X9a1i;'], // 9: LIVE FOREVER
]
