import { useEffect, useRef, useState } from "react";

const INITIAL_FORM = {
  fullName: "",
  workEmail: "",
  projectDetails: "",
};
const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "https://gblwebinfo.vercel.app"
).replace(/\/+$/, "");
const ENQUIRY_ENDPOINT = `${API_BASE_URL}/info/info`;

function supportsUserInvalid() {
  return (
    typeof CSS !== "undefined" &&
    typeof CSS.supports === "function" &&
    CSS.supports("selector(:user-invalid)")
  );
}

function linkError(el, shown) {
  const errorId = el.dataset.error;
  if (!errorId) return;
  const ids = (el.getAttribute("aria-describedby") || "")
    .split(/\s+/)
    .filter((id) => id && id !== errorId);
  if (shown) ids.push(errorId);
  if (ids.length) el.setAttribute("aria-describedby", ids.join(" "));
  else el.removeAttribute("aria-describedby");
}

function syncFieldAria({
  el,
  announce = false,
  flagged,
  announced,
  announcedFieldRef,
  announceTimerRef,
  setLiveError,
}) {
  if (!el?.matches?.("input, textarea")) return;

  const invalid =
    (supportsUserInvalid() && el.matches(":user-invalid")) ||
    el.classList.contains("is-invalid-fallback");

  if (invalid) {
    if (announce && !announced.has(el)) {
      const errorNode = document.getElementById(el.dataset.error);
      if (errorNode) {
        const labelText = el.labels?.[0]?.textContent?.trim() || "";
        const prefix = labelText ? `${labelText}: ` : "";
        const message = errorNode.textContent.replace(/\s+/g, " ").trim();
        clearTimeout(announceTimerRef.current);
        setLiveError("");
        announcedFieldRef.current = el;
        announceTimerRef.current = setTimeout(() => {
          setLiveError(`${prefix}${message}`);
        }, 500);
      }
      announced.add(el);
    }
    el.setAttribute("aria-invalid", "true");
    linkError(el, true);
    flagged.add(el);
  } else if (flagged.has(el) || el.getAttribute("aria-invalid") !== "true") {
    el.setAttribute("aria-invalid", "false");
    linkError(el, false);
    flagged.delete(el);
    announced.delete(el);
    if (announcedFieldRef.current === el) {
      clearTimeout(announceTimerRef.current);
      setLiveError("");
    }
  }
}

/**
 * Contact Us section with project enquiry form connected to POST /info/info,
 * deferred :user-invalid validation, synchronized ARIA error states, and async status handling.
 */
export default function ContactSection() {
  const formRef = useRef(null);
  const nameInputRef = useRef(null);
  const statusRef = useRef(null);
  const errorBannerRef = useRef(null);
  const abortControllerRef = useRef(null);
  const flaggedRef = useRef(new WeakSet());
  const announcedRef = useRef(new WeakSet());
  const dirtyFallbackRef = useRef(new WeakMap());
  const announceTimerRef = useRef(null);
  const announcedFieldRef = useRef(null);

  const [formValues, setFormValues] = useState(INITIAL_FORM);
  const [liveError, setLiveError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [submittedEnquiry, setSubmittedEnquiry] = useState(null);

  useEffect(() => {
    const form = formRef.current;
    if (!form) return undefined;

    const flagged = flaggedRef.current;
    const announced = announcedRef.current;
    form.querySelectorAll("input, textarea").forEach((el) =>
      syncFieldAria({
        el,
        announce: false,
        flagged,
        announced,
        announcedFieldRef,
        announceTimerRef,
        setLiveError,
      }),
    );

    const timerRef = announceTimerRef;
    return () => {
      clearTimeout(timerRef.current);
    };
  }, [submittedEnquiry]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const updateFallbackClass = (el, eventType) => {
    if (eventType === "invalid") {
      dirtyFallbackRef.current.set(el, {
        hasInteracted: true,
        hasBlurred: true,
      });
      el.classList.toggle("is-invalid-fallback", !el.validity.valid);
      return;
    }

    if (eventType === "input" && el.classList.contains("is-invalid-fallback")) {
      el.classList.toggle("is-invalid-fallback", !el.validity.valid);
    }

    if (supportsUserInvalid()) return;

    const state = dirtyFallbackRef.current.get(el) || {
      hasInteracted: false,
      hasBlurred: false,
    };

    if (eventType === "input") {
      state.hasInteracted = true;
      dirtyFallbackRef.current.set(el, state);
      if (state.hasBlurred) {
        el.classList.toggle("is-invalid-fallback", !el.validity.valid);
      }
    } else if (eventType === "blur") {
      state.hasBlurred = true;
      dirtyFallbackRef.current.set(el, state);
      if (state.hasInteracted) {
        el.classList.toggle("is-invalid-fallback", !el.validity.valid);
      }
    }
  };

  const handleFieldChange = (event) => {
    const { name, value } = event.target;
    setFormValues((prev) => ({ ...prev, [name]: value }));
    if (submitError) setSubmitError("");
    updateFallbackClass(event.target, "input");
    syncFieldAria({
      el: event.target,
      announce: false,
      flagged: flaggedRef.current,
      announced: announcedRef.current,
      announcedFieldRef,
      announceTimerRef,
      setLiveError,
    });
  };

  const handleFieldBlur = (event) => {
    updateFallbackClass(event.target, "blur");
    syncFieldAria({
      el: event.target,
      announce: true,
      flagged: flaggedRef.current,
      announced: announcedRef.current,
      announcedFieldRef,
      announceTimerRef,
      setLiveError,
    });
  };

  const handleFieldInvalid = (event) => {
    event.preventDefault();
    const target = event.target;
    updateFallbackClass(target, "invalid");
    announcedRef.current.add(target);
    syncFieldAria({
      el: target,
      announce: false,
      flagged: flaggedRef.current,
      announced: announcedRef.current,
      announcedFieldRef,
      announceTimerRef,
      setLiveError,
    });

    const form = formRef.current;
    if (!form) return;
    const firstInvalid = form.querySelector(":invalid");
    if (firstInvalid === target) {
      firstInvalid.focus();
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;

    const form = formRef.current;
    if (!form) return;

    if (!form.checkValidity()) {
      const firstInvalid = form.querySelector(":invalid");
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    const payload = {
      name: formValues.fullName.trim(),
      email: formValues.workEmail.trim(),
      message: formValues.projectDetails.trim(),
    };

    if (!payload.name || !payload.email || !payload.message) {
      setSubmitError("Please fill in your name, email, and project details.");
      requestAnimationFrame(() => errorBannerRef.current?.focus());
      return;
    }

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setIsSubmitting(true);
    setSubmitError("");

    try {
      const response = await fetch(ENQUIRY_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      let data = null;
      try {
        data = await response.json();
      } catch {
        data = null;
      }

      if (!response.ok) {
        const gatewayError =
          response.status >= 502 && response.status <= 504
            ? `Cannot reach the backend server (${response.status} ${response.statusText || "Bad Gateway"}). Make sure the server is running and try again.`
            : null;
        const message =
          data?.message ||
          gatewayError ||
          "Unable to send your enquiry right now. Please try again.";
        setSubmitError(message);
        requestAnimationFrame(() => errorBannerRef.current?.focus());
        return;
      }

      setSubmittedEnquiry({
        fullName: payload.name,
        workEmail: payload.email,
        message:
          data?.message || "Information received and emailed successfully.",
      });
      requestAnimationFrame(() => statusRef.current?.focus());
    } catch (error) {
      if (error?.name === "AbortError") return;
      setSubmitError(
        "Could not reach the server. Please check that the backend is running and try again.",
      );
      requestAnimationFrame(() => errorBannerRef.current?.focus());
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
      }
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setSubmittedEnquiry(null);
    setFormValues(INITIAL_FORM);
    setSubmitError("");
    setLiveError("");
    flaggedRef.current = new WeakSet();
    announcedRef.current = new WeakSet();
    dirtyFallbackRef.current = new WeakMap();
    requestAnimationFrame(() => nameInputRef.current?.focus());
  };

  return (
    <section id="contact" className="section-band contact-section">
      <div className="section-inner contact-grid">
        <div className="contact-intro">
          <p className="eyebrow eyebrow--dark">CONTACT US</p>
          <h2 className="contact-title">Tell us what you’re working on</h2>
          <p className="contact-lead">
            Planning a software project, modernising your IT or sourcing
            technology for your team? Tell us what you need and when you need
            it.
          </p>
          <div className="contact-rule" aria-hidden="true" />
          <p className="eyebrow eyebrow--dark">BASED IN CAMEROON</p>
        </div>

        <div className="enquiry-card">
          <h3 id="enquiry-heading" className="enquiry-card__title">
            Project enquiry
          </h3>

          <div className="visually-hidden" aria-live="polite">
            {liveError}
          </div>

          {submittedEnquiry ? (
            <div
              ref={statusRef}
              className="enquiry-status"
              role="status"
              aria-live="polite"
              tabIndex={-1}
            >
              <p className="enquiry-status__title">
                Enquiry sent for {submittedEnquiry.fullName}
              </p>
              <p className="enquiry-status__body">
                {submittedEnquiry.message} We will reply to{" "}
                {submittedEnquiry.workEmail}.
              </p>
              <div className="enquiry-status__actions">
                <button
                  type="button"
                  className="btn btn--primary btn--compact"
                  onClick={handleReset}
                >
                  Send another enquiry
                </button>
              </div>
            </div>
          ) : (
            <form
              ref={formRef}
              className="enquiry-form"
              aria-labelledby="enquiry-heading"
              aria-busy={isSubmitting}
              onSubmit={handleSubmit}
              onInvalidCapture={handleFieldInvalid}
            >
              {submitError ? (
                <div
                  ref={errorBannerRef}
                  className="enquiry-submit-error"
                  role="alert"
                  tabIndex={-1}
                >
                  <span aria-hidden="true">!</span>
                  <span>Error: {submitError}</span>
                </div>
              ) : null}

              <div className="enquiry-row">
                <div className="field-group">
                  <label htmlFor="enquiry-name" className="field-label">
                    Full name
                  </label>
                  <input
                    ref={nameInputRef}
                    id="enquiry-name"
                    name="fullName"
                    type="text"
                    className="field-control"
                    autoComplete="name"
                    required
                    placeholder="Your name"
                    data-error="enquiry-name-error"
                    value={formValues.fullName}
                    onChange={handleFieldChange}
                    onBlur={handleFieldBlur}
                  />
                  <p id="enquiry-name-error" className="field-error">
                    Error: Please enter your full name.
                  </p>
                </div>

                <div className="field-group">
                  <label htmlFor="enquiry-email" className="field-label">
                    Work email
                  </label>
                  <input
                    id="enquiry-email"
                    name="workEmail"
                    type="email"
                    className="field-control"
                    autoComplete="email"
                    autoCorrect="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    required
                    placeholder="you@company.com"
                    data-error="enquiry-email-error"
                    value={formValues.workEmail}
                    onChange={handleFieldChange}
                    onBlur={handleFieldBlur}
                  />
                  <p id="enquiry-email-error" className="field-error">
                    Error: Enter an email address in the format you@company.com.
                  </p>
                </div>
              </div>

              <div className="field-group">
                <label htmlFor="enquiry-details" className="field-label">
                  What do you need?
                </label>
                <textarea
                  id="enquiry-details"
                  name="projectDetails"
                  className="field-control field-control--textarea"
                  required
                  placeholder="Tell us about your goals, scope and timeline."
                  data-error="enquiry-details-error"
                  value={formValues.projectDetails}
                  onChange={handleFieldChange}
                  onBlur={handleFieldBlur}
                />
                <p id="enquiry-details-error" className="field-error">
                  Error: Please describe your goals, scope and timeline.
                </p>
              </div>

              <button
                type="submit"
                className="btn btn--primary btn--compact"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Sending enquiry…" : "Send enquiry"}{" "}
                {!isSubmitting ? <span aria-hidden="true">↗</span> : null}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
