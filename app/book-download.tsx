import {pages} from "./book";
import {Icon} from "./icons";

export function BookDownload() {
  return <div className="book-download">
    <a className="button download-button" href="/downloads/super-kids-a4.pdf"
      download="Super-Kids-Sereen-Khatib-A4.pdf" aria-describedby="download-details">
      <Icon name="download" size={18}/>Download PDF
    </a>
    <span id="download-details">A4 portrait · {pages.length + 1} pages</span>
  </div>;
}
