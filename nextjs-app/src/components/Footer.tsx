export default function Footer() {
  return (
    <footer className="content-container pb-40">
      <div className="border-t border-w20" />
      <div className="flex flex-wrap items-center gap-x-48 gap-y-24 pt-40">
        <p className="t5 text-w100">
          © L+R Inc
        </p>
        <div className="flex flex-wrap gap-x-24 gap-y-0">
          <a href="#" className="t6 -my-16 inline-flex py-16 text-w70 whitespace-nowrap">
            <span className="link-underline">
              Terms of Service
            </span>
          </a>
          <a href="#" className="t6 -my-16 inline-flex py-16 text-w70 whitespace-nowrap">
            <span className="link-underline">
              Privacy Policy
            </span>
          </a>
        </div>
      </div>
    </footer>
  );
}
