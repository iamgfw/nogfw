import React, {useEffect, useState} from "react";
import {Composition, continueRender, delayRender, staticFile} from "remotion";
import {Ep1, Ep2, Ep3, Ep4} from "./episodes";
import {TIMING} from "./shared";

export const Root: React.FC = () => {
  const [handle] = useState(() => delayRender("font"));
  useEffect(() => {
    const f = new FontFace("WenYuan", `url(${staticFile("font.woff2")})`);
    f.load().then((loaded) => { document.fonts.add(loaded); continueRender(handle); })
      .catch(() => continueRender(handle));
  }, [handle]);
  const eps = [Ep1, Ep2, Ep3, Ep4];
  return (
    <>
      {eps.map((C, i) => (
        <Composition key={i} id={`Entry0${i + 1}`} component={C}
          durationInFrames={TIMING[i + 1].frames} fps={25} width={1080} height={1440} />
      ))}
    </>
  );
};
