/* Small self-running visuals for the work showcase. CSS-driven, paused under reduced motion. */

export function IsoMini() {
  const zones: [string, string, number][] = [["vault", "Vault", 142], ["back", "Backstock", 58], ["floor", "Sales floor", 22]];
  return (
    <div className="vizIso" aria-hidden="true">
      <div className="isoStack">
        {zones.map(([id, label, n]) => (
          <div key={id} className={`isoSlab isoSlab-${id}`}>
            <span className="isoTop">
              <span className="isoLabel">{label}</span>
              <b className="isoCount">{n}</b>
            </span>
          </div>
        ))}
        <span className="isoChip vizChipUp" />
        <span className="isoChip isSale vizChipOut" />
        <span className="isoChip isSale vizChipOut vizDelay" />
      </div>
    </div>
  );
}

export function CubeMini() {
  const faces = [["front", "01", "＋", "Created"], ["right", "02", "#", "Metrc ID"], ["back", "03", "✓", "Verified"], ["left", "04", "⇅", "Tracked"]];
  return (
    <div className="vizCube" aria-hidden="true">
      <div className="popCubeCam">
        <div className="popCube vizCubeSpin">
          {faces.map(([f, n, g, t]) => (
            <div key={f} className={`popFace popFace-${f}`}>
              <span className="popFaceNum">{n}</span>
              <span className="popFaceGlyph">{g}</span>
              <span className="popFaceTitle">{t}</span>
            </div>
          ))}
          <div className="popFace popFace-top" />
          <div className="popFace popFace-bottom" />
        </div>
      </div>
      <div className="popShadow" />
    </div>
  );
}

export function ZkPhoneMini() {
  return (
    <div className="vizPhone" aria-hidden="true">
      <div className="vizPhoneScreen">
        <span className="vizPhoneLabel">Dazed zk-ID</span>
        <div className="vizPhoneStage">
          <div className="vizState vizScan">
            <div className="zkScanFrame"><div className="zkScanLine" /></div>
            <b>Scanning credential</b>
          </div>
          <div className="vizState vizProof">
            <div className="zkProofStack">
              <div className="zkProofNode active">ID</div>
              <div className="zkProofArrow" />
              <div className="zkProofNode active">Proof</div>
            </div>
            <b>Generating proof</b>
          </div>
          <div className="vizState vizOk">
            <div className="zkSuccessBadge">Verified · 21+</div>
            <b>Nothing else shared</b>
          </div>
        </div>
      </div>
    </div>
  );
}
