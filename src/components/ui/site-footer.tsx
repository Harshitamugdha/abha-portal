import Link from "next/link";
import { T } from "@/i18n/t";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container footer-columns">
        <div>
          <p className="footer-title"><T>ABHA Health Portal</T></p>
          <p>
            <T>One place to see your health records from every participating hospital. Doctors see them only while you
            allow it.</T>
          </p>
        </div>
        <div>
          <p className="footer-title"><T>For patients</T></p>
          <ul className="footer-links">
            <li>
              <Link href="/login" className="inline-block py-1"><T>Log in with ABHA</T></Link>
            </li>
            <li>
              <Link href="/#how-it-works" className="inline-block py-1"><T>How consent works</T></Link>
            </li>
            <li>
              <Link href="/#faq" className="inline-block py-1"><T>FAQs</T></Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="footer-title"><T>For staff</T></p>
          <ul className="footer-links">
            <li>
              <Link href="/staff/login" className="inline-block py-1"><T>Staff login</T></Link>
            </li>
            <li>
              <Link href="/staff/register" className="inline-block py-1"><T>Register as staff</T></Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="footer-bottom">
        <div className="container footer-bottom-inner">
          <span>
            © 2026 <T>ABHA Health Portal</T>
          </span>
          <span><T>Times are shown in Indian Standard Time</T></span>
        </div>
      </div>
    </footer>
  );
}
