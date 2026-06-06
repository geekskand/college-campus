import type { CSSProperties } from "react";
import Link from "next/link";
import { FaMapMarkerAlt, FaRupeeSign, FaStar } from "react-icons/fa";
import { PiTargetFill, PiChartLineUpFill } from "react-icons/pi";
import { collegeImage } from "@/lib/assets";
import { facets, recommendColleges, resolveCollegeImage } from "@/lib/data";

function money(value: number) {
  return `Rs. ${new Intl.NumberFormat("en-IN").format(value)}`;
}

function photoStyle(url: string) {
  return { "--college-image": `url(${url})` } as CSSProperties;
}

export default async function PredictorPage({ searchParams }: { searchParams: Promise<{ exam?: string; rank?: string }> }) {
  const params = await searchParams;
  const exam = params.exam ?? "";
  const rank = params.rank ? Number(params.rank) : 0;
  const results = exam && rank ? await Promise.all(recommendColleges(exam, rank).map(async (college) => ({
    ...college,
    image_url: await resolveCollegeImage(college)
  }))) : [];
  const exams = facets().exams;

  return (
    <section className="sections">
      <div className="intro">
        <span className="pill pill-warm"><PiTargetFill /> Dataset-driven matching</span>
        <h1>College predictor</h1>
        <p className="lead">Enter an exam and rank to see colleges where your rank is within the seeded cutoff threshold.</p>
      </div>
      <form className="toolbar">
        <div className="field">
          <label htmlFor="exam">Exam</label>
          <select id="exam" name="exam" defaultValue={exam} required>
            <option value="">Select exam</option>
            {exams.map((item) => <option key={item.value}>{item.value}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor="rank">Rank</label>
          <input id="rank" min={1} name="rank" type="number" defaultValue={params.rank} placeholder="1200" required />
        </div>
        <button className="primary" type="submit">Predict</button>
      </form>
      <div className="grid">
        {results.map((college) => (
          <Link className="card" href={`/colleges/${college.slug}`} key={college.id}>
            <div className="college-photo" style={photoStyle(collegeImage(college))}>
              <span className="photo-label">Cutoff rank {college.cutoff}</span>
            </div>
            <div className="card-body">
              <span className="pill pill-warm"><PiTargetFill /> Match</span>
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
      {exam && rank > 0 && !results.length && <p className="lead">No direct matches found. Try a broader exam route or improve rank range.</p>}
    </section>
  );
}
