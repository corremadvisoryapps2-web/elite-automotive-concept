"use client";
import { useEffect, useState } from "react";
import { ContactButton } from "@/components/site/contact";

/** Phones only: keeps the enquiry button within thumb reach between the hero and the contact section. */
export function EnquiryBar() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const end = document.getElementById("contact-band");
    const update = () => setShow(scrollY > innerHeight * 0.8 && (!end || end.getBoundingClientRect().top > innerHeight));
    update();
    addEventListener("scroll", update, { passive: true });
    return () => removeEventListener("scroll", update);
  }, []);
  return show ? <div className="fixed inset-x-0 bottom-0 z-20 bg-midnight p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:hidden"><ContactButton className="btn btn-primary min-h-13 w-full text-base">Contact Us</ContactButton></div> : null;
}
