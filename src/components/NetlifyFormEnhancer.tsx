"use client";

import { useEffect } from "react";

function encodeForm(form: HTMLFormElement) {
  const data = new FormData(form);
  return new URLSearchParams(
    Array.from(data.entries()).map(([key, value]) => [
      key,
      typeof value === "string" ? value : value.name,
    ]),
  ).toString();
}

export function NetlifyFormEnhancer() {
  useEffect(() => {
    const forms = Array.from(
      document.querySelectorAll<HTMLFormElement>(
        'form[data-netlify="true"], form[name="project-enquiry"], form[name="guide-request"]',
      ),
    );

    const cleanups = forms.map((form) => {
      const submitButton = form.querySelector<HTMLButtonElement>('button[type="submit"]');
      const originalButtonText = submitButton?.textContent ?? "Submit";

      const handleSubmit = async (event: SubmitEvent) => {
        event.preventDefault();
        if (submitButton) {
          submitButton.disabled = true;
          submitButton.textContent = "Sending…";
        }
        form.querySelector("[data-form-error]")?.remove();

        try {
          const response = await fetch("/netlify-forms.html", {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: encodeForm(form),
          });
          if (!response.ok) throw new Error(`Netlify returned ${response.status}`);
          const destination = form.getAttribute("action") || "/thank-you";
          window.location.href = new URL(destination, window.location.origin).href;
        } catch {
          const error = document.createElement("p");
          error.setAttribute("data-form-error", "true");
          error.setAttribute("role", "alert");
          error.textContent = "We could not send this yet. Please try again or chat with us on WhatsApp.";
          error.style.color = "#b3261e";
          form.append(error);
          if (submitButton) {
            submitButton.disabled = false;
            submitButton.textContent = originalButtonText;
          }
        }
      };

      form.addEventListener("submit", handleSubmit);
      return () => form.removeEventListener("submit", handleSubmit);
    });

    return () => cleanups.forEach((cleanup) => cleanup());
  }, []);

  return null;
}
