import {Audio, Composition, registerRoot, staticFile} from 'remotion';
import {RiverJourney} from './RiverJourney';

function Mississippi() {
  return <><RiverJourney/><Audio src={staticFile('river/mix.m4a')}/></>;
}
function River() {
  return <Composition id="Mississippi" component={Mississippi} width={1080} height={1920} fps={30} durationInFrames={900}/>;
}
registerRoot(River);
