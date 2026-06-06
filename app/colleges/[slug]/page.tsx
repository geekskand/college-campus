import type { CSSProperties } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FaBalanceScale, FaBriefcase, FaChartLine, FaMapMarkerAlt, FaRupeeSign, FaStar } from "react-icons/fa";
import { PiBooksFill, PiGraduationCapFill, PiMedalFill, PiUsersThreeFill } from "react-icons/pi";
import { collegeImage } from "@/lib/assets";
import { getCollege, resolveCollegeImage, savedCollegeIds } from "@/lib/data";
import SaveButton from "@/app/save-button";

function money(value: number) {
  return `Rs. ${new Intl.NumberFormat("en-IN").format(value)}`;
}

function photoStyle(url: string) {
  return { "--college-image": `url(${url})` } as CSSProperties;
}

export default async function CollegeDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const college = getCollege(slug);
  if (!college) notFound();
  const saved = await savedCollegeIds();
  const imageUrl = await resolveCollegeImage(college);
  const collegeWithImage = { ...college, image_url: imageUrl };

  return (
    <div className="split">
      <section className="sections">
        <div className="detail-hero" style={photoStyle(collegeImage(collegeWithImage))}>
          <div className="meta"><FaMapMarkerAlt /> {college.city}, {college.state}</div>
          <h1>{college.name}</h1>
          <p className="lead">{college.overview}</p>
          <div className="actions relative z-[1] mt-6">
            <SaveButton id={college.id} saved={saved.includes(college.id)}>Save college</SaveButton>
            <Link className="ghost" href={`/compare?ids=${college.id}`}><FaBalanceScale /> Compare</Link>
          </div>
        </div>

        <div className="panel">
          <div className="mb-4 flex items-center gap-3">
            <span className="icon-badge"><PiBooksFill /></span>
            <h2>Courses</h2>
          </div>
          <ul className="course-list">
            <li><span className="icon-badge"><PiGraduationCapFill /></span><span><strong>B.Tech Computer Science</strong><br />4 years - {money(college.fees)}</span></li>
            <li><span className="icon-badge"><PiGraduationCapFill /></span><span><strong>Electronics and Communication</strong><br />4 years - {money(Math.round(college.fees * 0.92))}</span></li>
            <li><span className="icon-badge"><PiGraduationCapFill /></span><span><strong>MBA or Management Studies</strong><br />2 years - {money(Math.round(college.fees * 1.2))}</span></li>
          </ul>
        </div>

        <div className="panel">
          <div className="mb-4 flex items-center gap-3">
            <span className="icon-badge"><FaBriefcase /></span>
            <h2>Placements</h2>
          </div>
          <p className="lead">Average package is {money(college.placement)} with strong hiring from technology, consulting, product, and analytics roles.</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <div className="rounded-lg bg-[#f7fbfb] p-4"><FaChartLine className="mb-2 text-[#0f766e]" /><strong>Outcome first</strong><p className="muted">High recruiter pull for core and digital roles.</p></div>
            <div className="rounded-lg bg-[#fff7ed] p-4"><PiMedalFill className="mb-2 text-[#b45309]" /><strong>Brand signal</strong><p className="muted">Strong recognition in admission shortlists.</p></div>
            <div className="rounded-lg bg-[#f7fbfb] p-4"><PiUsersThreeFill className="mb-2 text-[#0f766e]" /><strong>Peer network</strong><p className="muted">Active clubs, alumni, and student groups.</p></div>
          </div>
        </div>

        <div className="panel">
          <div className="mb-4 flex items-center gap-3">
            <span className="icon-badge"><FaStar /></span>
            <h2>Reviews</h2>
          </div>
          <ul className="review-list">
            <li><span className="icon-badge"><FaStar /></span><span><strong>Academic depth</strong><br />Faculty quality and peer group are consistently rated well by students.</span></li>
            <li><span className="icon-badge"><PiUsersThreeFill /></span><span><strong>Campus life</strong><br />Clubs, events, and hostel communities create a strong student experience.</span></li>
            <li><span className="icon-badge"><PiMedalFill /></span><span><strong>Decision signal</strong><br />{college.rating}/5 overall, best suited for students prioritizing outcomes and brand strength.</span></li>
          </ul>
        </div>
      </section>

      <aside className="panel h-fit lg:sticky lg:top-24">
        <h2>Snapshot</h2>
        <div className="mt-4 grid gap-3">
          <div className="rounded-lg bg-[#f7fbfb] p-4"><strong className="flex items-center gap-2 text-lg"><FaRupeeSign /> {money(college.fees)}</strong><span className="muted">Annual fees</span></div>
          <div className="rounded-lg bg-[#fff7ed] p-4"><strong className="text-lg">{money(college.placement)}</strong><br /><span className="muted">Avg placement</span></div>
          <div className="rounded-lg bg-[#f7fbfb] p-4"><strong className="flex items-center gap-2 text-lg"><FaStar /> {college.rating}</strong><span className="muted">Rating</span></div>
        </div>
        <p className="muted mt-4">Accepted exam: {college.exams}. Predictor cutoff rank: {college.cutoff}.</p>
      </aside>
    </div>
  );
}
