import { useEffect } from "react";

// Preserve old bookmarks while keeping the homepage as the only inquiry form.
export default function Contact() {
  useEffect(() => {
    window.location.replace("/#contact");
  }, []);
  return <a href="/#contact">Start a project</a>;
}
