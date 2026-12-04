import assert from 'node:assert/strict';
import {matchProvince,provinces} from '../src/field/complete/province.ts';
import areas from '../src/field/complete/solomonProvinces.json' with {type:'json'};

const lookup = (longitude,latitude,accuracy=10) => matchProvince({longitude,latitude,accuracy},areas);
const points = {
 'SB-CT':[159.999,-9.443], 'SB-GU':[160.134,-9.602], 'SB-ML':[161.021,-8.937],
 'SB-WE':[157.597,-8.303], 'SB-CE':[160.18,-9.058], 'SB-IS':[159.18,-8.03],
 'SB-CH':[157.055,-7.1], 'SB-MK':[161.8,-10.558], 'SB-TE':[165.937,-10.742],
 'SB-RB':[160.24,-11.61],
};
assert.deepEqual(Object.keys(areas).sort(),Object.keys(provinces).sort());
for (const [code,point] of Object.entries(points)) assert.equal(lookup(...point),code);
for (const point of [[0,0],[159,-10],[159.999,-9.443,5000],[159.93971,-9.43288],
 [159.999,-9.443,-1],[159.999,-9.443,NaN],[NaN,-9.443]]) assert.equal(lookup(...point),'');
console.log('PASS all ten province fixtures, boundary, offshore, invalid and uncertain fixes');
