import type { CSSProperties } from "react";
import Link from "next/link";
import { FaHeart, FaMapMarkerAlt, FaRupeeSign, FaStar } from "react-icons/fa";
import { PiChartLineUpFill } from "react-icons/pi";
import { collegeImage } from "@/lib/assets";
import { currentUser, resolveCollegeImage, savedColleges } from "@/lib/data";

function money(value: number) {
  return `Rs. ${new Intl.NumberFormat("en-IN").format(value)}`;
}

function photoStyle(url: string) {
  return { "--college-image": `url(${url})` } as CSSProperties;
}

export default async function SavedPage() {
  const user = await currentUser();
  const colleges = await Promise.all((await savedColleges()).map(async (college) => ({
    ...college,
    image_url: await resolveCollegeImage(college)
  })));

  if (!user) {
    return <div className="panel"><h1>Saved colleges</h1><p className="lead">Login to build a persistent shortlist.</p><Link className="primary" href="/login">Login</Link></div>;
  }

  return (
    <section className="sections">
      <div className="intro">
        <span className="pill pill-warm"><FaHeart /> Personal shortlist</span>
        <h1>Your shortlist</h1>
      </div>
      <div className="grid">
        {colleges.map((college) => (
          <Link className="card" href={`/colleges/${college.slug}`} key={college.id}>
            <div className="college-photo" style={photoStyle(collegeImage(college))}>
              <span className="photo-label">Saved</span>
            </div>
            <div className="card-body">
              <h3>{college.name}</h3>
              <p className="meta"><FaMapMarkerAlt /> {college.city}, {college.state}</p>
              <div className="metric">
                <div><strong><FaRupeeSign /> {money(college.fees)}</strong><span>Fees</span></div>
                <div><strong><PiChartLineUpFill /> {money(college.placement)}</strong><span>Package</span></div>
                <div><strong><FaStar /> {college.rating}</strong><span>Rating</span></div>
              </div>
            </div>
          </Link>
        ))}
      </div>
      {!colleges.length && <p className="lead">No saved colleges yet. Explore listings and tap Save.</p>}
    </section>
  );
}
