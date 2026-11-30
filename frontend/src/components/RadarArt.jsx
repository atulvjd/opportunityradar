import { Sparkles, BriefcaseBusiness, Trophy } from "lucide-react";

export function RadarArt() {
  return (
    <div className="radar-art" aria-hidden="true">
      <div className="orbit o1" />
      <div className="orbit o2" />
      <div className="orbit o3" />
      <div className="orbit o4" />
      <div className="radar-sweep" />
      <div className="orbit-line horizontal" />
      <div className="orbit-line vertical" />
      <span className="orbit-dot d1" />
      <span className="orbit-dot d2" />
      <span className="orbit-dot d3" />
      <div className="orbit-center">
        <Sparkles size={24} />
      </div>
      <div className="orbit-label label1">
        <Trophy size={14} /> Your next challenge
      </div>
      <div className="orbit-label label2">
        <BriefcaseBusiness size={14} /> A new beginning
      </div>
    </div>
  );
}
