import {Audio, Composition, registerRoot, staticFile} from 'remotion';
import {FirstClick} from './FirstClick';
import {HashDecode} from './HashDecode';

function OneTap() {
  return <><HashDecode/><Audio src={staticFile('hash/pulse.m4a')}/></>;
}
function Short() {
  return <><FirstClick/><Audio src={staticFile('rush/short.m4a')}/></>;
}
function Full() {
  return <><FirstClick/><Audio src={staticFile('rush/full.m4a')}/></>;
}
function Ads() {
  // FirstClick also uses durationInFrames to choose its timing map.
  return <>
    <Composition id="OneTap" component={OneTap} width={1920} height={1080} fps={30} durationInFrames={900}/>
    <Composition id="FirstClickShort" component={Short} width={1080} height={1920} fps={30} durationInFrames={900}/>
    <Composition id="FirstClickFull" component={Full} width={1080} height={1920} fps={30} durationInFrames={1122}/>
  </>;
}
registerRoot(Ads);
