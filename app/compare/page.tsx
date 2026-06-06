import type { CSSProperties } from "react";
import Link from "next/link";
import { FaBalanceScale, FaMapMarkerAlt, FaRupeeSign, FaStar } from "react-icons/fa";
import { PiChartLineUpFill } from "react-icons/pi";
import { collegeImage } from "@/lib/assets";
import { getCollegeByIds, resolveCollegeImage, searchColleges } from "@/lib/data";

function money(value: number) {
  return `Rs. ${new Intl.NumberFormat("en-IN").format(value)}`;
}

function photoStyle(url: string) {
  return { "--college-image": `url(${url})` } as CSSProperties;
}

export default async function ComparePage({ searchParams }: { searchParams: Promise<{ ids?: string }> }) {
  const params = await searchParams;
  const selectedIds = (params.ids ?? "").split(",").filter(Boolean).map(Number).slice(0, 3);
  const selected = await Promise.all(getCollegeByIds(selectedIds).map(async (college) => ({
    ...college,
    image_url: await resolveCollegeImage(college)
  })));
  const all = searchColleges({}).items;

  return (
    <section className="sections">
      <div className="intro">
        <span className="pill pill-warm"><FaBalanceScale /> Compare up to 3 colleges</span>
        <h1>Side-by-side decision board</h1>
        <p className="lead">Quickly evaluate fees, placements, rating, location, and accepted exam before opening detailed pages.</p>
      </div>
      <form className="toolbar">
        {[0, 1, 2].map((index) => (
          <div className="field" key={index}>
            <label htmlFor={`college-${index}`}>College {index + 1}</label>
            <select id={`college-${index}`} name="pick" defaultValue={selected[index]?.id ?? ""}>
              <option value="">Select college</option>
              {all.map((college) => <option key={college.id} value={college.id}>{college.name}</option>)}
            </select>
          </div>
        ))}
        <CompareSubmit />
      </form>

      <div className="grid">
        {selected.map((college) => (
          <Link className="card" href={`/colleges/${college.slug}`} key={college.id}>
            <div className="college-photo" style={photoStyle(collegeImage(college))}>
              <span className="photo-label">{college.exams}</span>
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

      <div className="compare">
        <div><strong>Metric</strong></div>
        {[0, 1, 2].map((index) => <div key={index}><strong>{selected[index]?.name ?? "Choose college"}</strong></div>)}
        <div>Location</div>
        {[0, 1, 2].map((index) => <div key={index}>{selected[index] ? `${selected[index].city}, ${selected[index].state}` : "-"}</div>)}
        <div>Annual fees</div>
        {[0, 1, 2].map((index) => <div key={index}>{selected[index] ? money(selected[index].fees) : "-"}</div>)}
        <div>Average placement</div>
        {[0, 1, 2].map((index) => <div key={index}>{selected[index] ? money(selected[index].placement) : "-"}</div>)}
        <div>Rating</div>
        {[0, 1, 2].map((index) => <div key={index}>{selected[index]?.rating ?? "-"}</div>)}
        <div>Accepted exam</div>
        {[0, 1, 2].map((index) => <div key={index}>{selected[index]?.exams ?? "-"}</div>)}
      </div>
    </section>
  );
}

function CompareSubmit() {
  return (
    <button className="primary" formAction={async (formData: FormData) => {
      "use server";
      const { redirect } = await import("next/navigation");
      const ids = formData.getAll("pick").filter(Boolean).join(",");
      redirect(`/compare?ids=${ids}`);
    }} type="submit">Compare</button>
  );
}
