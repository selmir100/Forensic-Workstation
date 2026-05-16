import { Map } from "lucide-react";
import React from "react";
import { displayText, formatCaseTime } from "../utils/formatters.js";

function array(value) {
  return Array.isArray(value) ? value : [];
}

export default function SceneMap({ caseFile }) {
  const scene = caseFile?.sceneLogic || {};
  const areas = array(scene.areas).length ? array(scene.areas) : ["Primary Scene", "Approach Corridor", "Service Entry", "Blind Spot", "Office"];
  const cameras = array(scene.cameras);
  const doors = array(scene.doors);
  const blindSpots = array(scene.blindSpots);
  const routes = array(scene.movementRoutes);
  const evidenceLocations = array(scene.evidenceLocations);

  return (
    <div className="panel scene-panel">
      <div className="section-title"><Map size={17} /><h2>Scene Map</h2></div>
      <div className="scene-map">
        {areas.slice(0, 5).map((area, index) => (
          <div className={`room ${index === 0 ? "press" : ""}`} key={`${displayText(area, "area")}-${index}`}>
            <strong>{displayText(area, `Area ${index + 1}`)}</strong>
            <span>{displayText(evidenceLocations[index] || cameras[index] || blindSpots[index], "scene zone")}</span>
          </div>
        ))}
      </div>

      <section className="spatial-section">
        <h3>Areas</h3>
        <div className="spatial-list">{areas.map((area, index) => <span key={`${displayText(area, "area")}-${index}`}>{displayText(area, `Area ${index + 1}`)}</span>)}</div>
      </section>

      <section className="spatial-section">
        <h3>Cameras</h3>
        <div className="spatial-cards">
          {cameras.length ? cameras.map((camera, index) => (
            <article key={`${displayText(camera, "camera")}-${index}`}>
              <strong>{displayText(camera, `Camera ${index + 1}`)}</strong>
              <p>{camera.location || camera.area || "Location not logged."}</p>
              <p>{camera.visibilityNote || camera.note || "Visibility note not logged."}</p>
            </article>
          )) : <p className="briefing">No camera records available.</p>}
        </div>
      </section>

      <section className="spatial-section">
        <h3>Doors & Access</h3>
        <div className="spatial-cards">
          {doors.length ? doors.map((door, index) => (
            <article key={`${door.id || "door"}-${index}`}>
              <strong>Door {door.id || index + 1}: {door.opensToward || "direction not logged"}</strong>
              <p>Visibility: {door.visibilityNote || "visibility not logged"}</p>
              <p>Noise: {door.noiseNote || "noise not logged"}</p>
            </article>
          )) : <p className="briefing">No door or access notes available.</p>}
        </div>
      </section>

      <section className="spatial-section">
        <h3>Blind Spots</h3>
        <div className="spatial-list">{blindSpots.length ? blindSpots.map((spot, index) => <span key={`${displayText(spot, "blind spot")}-${index}`}>{displayText(spot, "blind spot")}</span>) : <span>No blind spots logged</span>}</div>
      </section>

      <section className="spatial-section">
        <h3>Spatial Notes</h3>
        <div className="spatial-list">{routes.length ? routes.map((route, index) => <span key={`${displayText(route, "route")}-${index}`}>{displayText(route, "movement route")}</span>) : <span>No movement routes logged</span>}</div>
      </section>

      <section className="spatial-section">
        <h3>Related Timeline Events</h3>
        <div className="timeline-compact">
          {(caseFile?.timelineEvents || []).map((event) => (
            <div key={event.id}><time>{formatCaseTime(event.time)}</time><span>{event.text}</span></div>
          ))}
        </div>
      </section>
    </div>
  );
}
