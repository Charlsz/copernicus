import type { ReactNode } from "react";
import { Sidebar } from "../components/Sidebar";

const SOURCES = [
  ["Astronomy Picture of the Day", "https://science.nasa.gov/apod/"],
  ["EPIC Earth camera", "https://epic.gsfc.nasa.gov/"],
  ["GIBS satellite imagery", "https://www.earthdata.nasa.gov/engage/open-data-services-software/earthdata-developer-portal/gibs-api"],
  ["EONET natural events", "https://eonet.gsfc.nasa.gov/"],
  ["Mars raw images", "https://mars.nasa.gov/mars2020/multimedia/raw-images/"],
  ["JPL close approaches", "https://cneos.jpl.nasa.gov/ca/"],
  ["Exoplanet Archive", "https://exoplanetarchive.ipac.caltech.edu/"],
  ["Image and Video Library", "https://images.nasa.gov/"],
];

export default function ShellLayout({ children }: { children: ReactNode }) {
  return (
    <div className="app-shell">
      <Sidebar />
      <main id="main-content" className="page">
        {children}
        <footer className="colophon">
          <p>Copernicus reads these NASA sources directly. It is not affiliated with NASA.</p>
          <ul>
            {SOURCES.map(([name, url]) => (
              <li key={url}>
                <a href={url}>{name}</a>
              </li>
            ))}
          </ul>
        </footer>
      </main>
    </div>
  );
}
