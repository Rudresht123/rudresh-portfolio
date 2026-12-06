/* ══════════════════════════════════════════════════════════════════════
   Contact form — jQuery
   Checks the fields, then sends the message to FormSubmit with AJAX, so
   the visitor stays on this page (no redirect). When it's sent, a
   thank-you panel takes the place of the fields inside the form card.

   Without JavaScript the form still works: the browser posts it to
   FormSubmit, which then redirects to thanks.html (the `_next` field).
   ══════════════════════════════════════════════════════════════════════ */
jQuery(function ($) {
  "use strict";

  var $form = $("#contactForm");
  if (!$form.length) return;

  var $status = $("#formStatus");
  var $button = $form.find("button[type=submit]");
  var $done   = $("#formDone");
  var note    = $.trim($status.text());   // "Usually replies within a day or two."

  // The form's action is https://formsubmit.co/<email> (or FormSubmit's hashed
  // alias for it). The AJAX address is the same with /ajax/ in front.
  var AJAX_URL = "https://formsubmit.co/ajax/" + $form.attr("action").split("/").pop();

  /* ── 1. Field checks ──────────────────────────────────────────────────
     One rule per required field. A rule gets the trimmed value and
     returns an error message, or "" when the value is fine.            */
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  var rules = {
    name: function (v) {
      if (!v) return "Please tell me your name.";
      if (v.length < 2) return "That looks a little short.";
      return "";
    },
    email: function (v) {
      if (!v) return "I'll need an email to reply to.";
      if (!EMAIL_RE.test(v)) return "That doesn't look like a valid email address.";
      return "";
    },
    message: function (v) {
      if (!v) return "Let me know what you're working on.";
      if (v.length < 10) return "A few more words would help — at least 10 characters.";
      return "";
    }
  };

  // Runs the rule for one input, shows or clears its error. True if valid.
  function check($input) {
    var id    = $input.attr("id");
    var error = rules[id]($.trim($input.val()));

    $input.closest(".field").toggleClass("has-error", error !== "");
    if (error) $input.attr("aria-invalid", "true");
    else       $input.removeAttr("aria-invalid");
    $("#err-" + id).text(error);

    return error === "";
  }

  // The small line next to the button. type: "ok", "error" or nothing.
  function setStatus(text, type) {
    $status.text(text).removeClass("is-ok is-error");
    if (type) $status.addClass("is-" + type);
  }

  // Check a field when the visitor leaves it, and again while they fix it
  $.each(rules, function (id) {
    $("#" + id)
      .on("blur", function () { check($(this)); })
      .on("input", function () {
        if ($(this).closest(".field").hasClass("has-error")) check($(this));
      });
  });

  /* ── 2. Sending ───────────────────────────────────────────────────── */
  $form.on("submit", function (e) {
    e.preventDefault();   // stay on this page: we send it ourselves below

    var $firstBad = null;
    $.each(rules, function (id) {
      var $input = $("#" + id);
      if (!check($input) && !$firstBad) $firstBad = $input;
    });

    if ($firstBad) {
      setStatus("Please fix the highlighted fields and try again.", "error");
      $firstBad.trigger("focus");
      return;
    }

    $button.prop("disabled", true).addClass("is-loading");
    setStatus("Sending your message…", "ok");

    $.ajax({
      url: AJAX_URL,
      method: "POST",
      // Every field except _next, which only matters for the no-JS redirect
      data: $form.find(":input").not("[name=_next]").serialize(),
      dataType: "json",
      timeout: 20000
    })
      .done(function (res) {
        // FormSubmit answers { "success": "true", ... } when the email is on its way
        if (String(res.success) === "true") showDone();
        else showError(res.message);
      })
      .fail(function (xhr) {
        showError(xhr.responseJSON && xhr.responseJSON.message);
      })
      .always(function () {
        $button.prop("disabled", false).removeClass("is-loading");
      });
  });

  /* ── 3. Sent / not sent ───────────────────────────────────────────── */
  function showDone() {
    var firstName = $.trim($("#name").val()).split(/\s+/)[0];
    $("#formDoneName").text(firstName ? ", " + firstName : "");

    // Keep the card the same height, so the page doesn't jump
    $form.css("min-height", $form.outerHeight()).addClass("is-sent");
    $form[0].reset();
    setStatus(note);

    $done.prop("hidden", false);
    $done.find("h3").trigger("focus");   // screen readers announce the heading
  }

  function showError(serverMessage) {
    // e.g. "This form needs Activation…" before the one-time FormSubmit email is confirmed
    if (serverMessage && window.console) console.warn("FormSubmit:", serverMessage);
    setStatus("Couldn't send right now. Please try again, or email me directly.", "error");
  }

  // "Send another message": back to an empty form
  $("#formAgain").on("click", function () {
    $done.prop("hidden", true);
    $form.removeClass("is-sent").css("min-height", "");
    $("#name").trigger("focus");
  });
});
