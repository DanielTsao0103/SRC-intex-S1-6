import { directGiftLimit } from '../config/donations';

/** Direct large gifts to the existing donor form without collecting payment details. */
export function MajorGiftNotice() {
  return <>For gifts over <strong>{directGiftLimit}</strong>, you must <a className="major-gift-link" href="#/inquiry?type=donor">submit a donor inquiry</a> instead of using Zeffy.</>;
}
