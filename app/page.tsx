import type { CSSProperties } from "react";
import Link from "next/link";
import { FaArrowRight, FaHeart, FaMapMarkerAlt, FaRupeeSign, FaStar, FaUniversity } from "react-icons/fa";
import { PiSparkleFill } from "react-icons/pi";
import { collegeImage } from "@/lib/assets";
import { facets, resolveCollegeImage, savedCollegeIds, searchColleges } from "@/lib/data";
import SaveButton from "./save-button";

function money(value: number) {
  return `Rs. ${new Intl.NumberFormat("en-IN").format(value)}`;
}

function photoStyle(url: string) {
  return { "--college-image": `url(${url})` } as CSSProperties;
}

export default async function Home({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const params = await searchParams;
  const data = searchColleges({
    q: params.q,
    location: params.location,
    type: params.type,
    maxFees: params.maxFees ? Number(params.maxFees) : undefined,
    page: params.page ? Number(params.page) : 1
  });
  const saved = await savedCollegeIds();
  const options = facets();
  const colleges = await Promise.all(data.items.map(async (college) => ({
    ...college,
    image_url: await resolveCollegeImage(college)
  })));

  return (
    <>
      <section className="intro">
        <span className="pill pill-warm"><PiSparkleFill /> 12 curated colleges - search, compare, decide</span>
        <h1>Find colleges that match your rank, budget, and ambition.</h1>
        <p className="lead">A polished discovery workspace with saved colleges, comparison, and a rank-based predictor.</p>
      </section>

      <form className="toolbar">
        <div className="field">
          <label htmlFor="q">Search</label>
          <input id="q" name="q" defaultValue={params.q} placeholder="College, city, state" />
        </div>
        <div className="field">
          <label htmlFor="location">Location</label>
          <select id="location" name="location" defaultValue={params.location ?? ""}>
            <option value="">All states</option>
            {options.locations.map((item) => <option key={item.value}>{item.value}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor="type">Type</label>
          <select id="type" name="type" defaultValue={params.type ?? ""}>
            <option value="">Any</option>
            {options.types.map((item) => <option key={item.value}>{item.value}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor="maxFees">Max fees</label>
          <input id="maxFees" name="maxFees" type="number" defaultValue={params.maxFees} placeholder="300000" />
        </div>
        <button className="primary" type="submit">Apply</button>
      </form>

      <div className="grid">
        {colleges.map((college) => (
          <article className="card" key={college.id}>
            <div className="college-photo" style={photoStyle(collegeImage(college))}>
              <span className="photo-label"><FaUniversity /> {college.type}</span>
            </div>
            <div className="card-body">
              <div className="meta"><FaMapMarkerAlt /> {college.city}, {college.state}</div>
              <h3>{college.name}</h3>
              <div className="stat-row">
                <span className="pill">{college.type}</span>
                <span className="pill pill-warm">{college.exams}</span>
              </div>
              <div className="metric">
                <div><strong><FaRupeeSign /> {money(college.fees)}</strong><span>Annual fees</span></div>
                <div><strong><FaStar /> {college.rating}</strong><span>Rating</span></div>
                <div><strong>{money(college.placement)}</strong><span>Avg package</span></div>
              </div>
              <div className="actions">
                <Link className="primary" href={`/colleges/${college.slug}`}>Details <FaArrowRight /></Link>
                <SaveButton id={college.id} saved={saved.includes(college.id)}><FaHeart /> Save</SaveButton>
              </div>
            </div>
          </article>
        ))}
      </div>

      <div className="pagination">
  {data.page > 1 && (
    <Link className="ghost" href={`/?${new URLSearchParams({ ...params as Record<string, string>, page: String(data.page - 1) })}`}>← Prev</Link>
  )}

  {Array.from({ length: data.pages }, (_, index) => {
    const page = index + 1;
    const near = Math.abs(page - data.page) <= 2;
    const edge = page === 1 || page === data.pages;
    if (!near && !edge) {
      if (page === 2 || page === data.pages - 1) {
        return <span key={page}>…</span>;
      }
      return null;
    }
    const next = new URLSearchParams(params as Record<string, string>);
    next.set("page", String(page));
    return (
      <Link className={page === data.page ? "primary" : "ghost"} key={page} href={`/?${next.toString()}`}>
        {page}
      </Link>
    );
  })}

  {data.page < data.pages && (
    <Link className="ghost" href={`/?${new URLSearchParams({ ...params as Record<string, string>, page: String(data.page + 1) })}`}>Next →</Link>
  )}
</div>
    </>
  );
}
