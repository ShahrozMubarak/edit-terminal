import {Composition, registerRoot} from 'remotion';
import {Rehearsal} from './Rehearsal';

function Root() {
  return <>
    <Composition id="PassageWide" component={Rehearsal} width={1920} height={1080} fps={30} durationInFrames={195}/>
    <Composition id="PassageTall" component={Rehearsal} width={1080} height={1920} fps={30} durationInFrames={195}/>
  </>;
}

registerRoot(Root);
