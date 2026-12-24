
const $ = (s) => document.querySelector(s);

let left;
let dodges;
let fails;
let start;
let run = 0;
let done;
let expired;
let sure;
let off = () => {};

const say = (m) => {
    $("#msg").textContent = m;
};

const later = (fn, ms) => {
    const r = run;
    setTimeout(() => {
      if (r === run) {
        fn();
      }
    }, ms);
};

function fail(m) {
    fails++;
    left = Math.max(1, left - 15);
    draw();
    say(m);
}

function draw() {
    $("#clock").textContent =
      String((left / 60) | 0).padStart(2, "0") +
      ":" +
      String(left % 60).padStart(2, "0");
}

function show(title, body) {
    off();
    off = () => {};
    $("#stage").innerHTML = "<h2>" + title + "</h2>" + body;
    say("");
}

setInterval(() => {
    if (done) return;

    left -= Math.random() < 0.15 ? 4 : 1;

    if (left <= 0) {
      left = 7;
      say("DEADLINE EXTENDED. YOU MAY NOT LEAVE YET.");
    }

    draw();
}, 1000);

function roll() {
    const goal = String(100000 + (Math.random() * 899999) | 0);
    let typed = "";
    let slipped = false;

    show(
      "IDENTITY VERIFICATION",
      `<p>Our records identify you as <b>${goal}</b>. Enter your number carefully.</p><div class="big" id="v"></div><p>Digit <span id="i"></span> of 6: <b class="big" id="d"></b></p><input type="range" id="r" min="0" max="9" value="0" aria-label="Digit"><p><button id="n">CONFIRM DIGIT</button></p>`,
    );

    const r = $("#r");
    const paint = () => {
      $("#v").textContent = [...typed.padEnd(6, "_")].join(" ");
      $("#i").textContent = Math.min(typed.length + 1, 6);
      $("#d").textContent = r.value;
    };

    r.oninput = paint;
    r.onchange = () => {
      if (!slipped && typed.length % 2) {
        slipped = true;
        r.value = +r.value < 9 ? +r.value + 1 : 8;
        paint();
        say("INPUT ALTERED BY SYSTEM. WE KNOW YOUR NUMBER.");
      }
    };

    $("#n").onclick = () => {
      if (r.value === goal[typed.length]) {
        typed += r.value;
      } else {
        typed = "";
        fail("RECORD MISMATCH. THAT WAS NOT YOUR FIRST ATTEMPT.");
      }

      r.value = 0;
      slipped = false;
      paint();

      if (typed.length === 6) {
        say("IDENTITY CONFIRMED. WE REMEMBER YOU.");
        $("#n").disabled = true;
        later(upload, 1500);
      }
    };

    paint();
}

function upload() {
    let selectedFile = null;
    let progress = 0;
    let interval = null;

    show(
      "SUBMIT YOUR FILE",
      '<p>SELECT YOUR ASSIGNMENT FILE.</p>' +
        '<input type="file" id="file">' +
        '<p id="filename">NO FILE SELECTED.</p>' +
        '<p id="status">AWAITING INPUT...</p>' +
        '<div id="lane"><button id="n" disabled>UPLOAD FILE</button></div>' +
        '<p id="progress">0%</p>',
    );

    const fileInput = $("#file");
    const button = $("#n");

    fileInput.onchange = () => {
      selectedFile = fileInput.files[0];

      if (selectedFile) {
        $("#filename").textContent = selectedFile.name;
        $("#status").textContent = "FILE DETECTED. WE WILL INSPECT IT.";
        button.disabled = false;
      }
    };

    button.onclick = () => {
      if (!selectedFile) {
        fail("NO FILE DETECTED.");
        return;
      }

      button.disabled = true;
      fileInput.disabled = true;
      $("#status").textContent = "UPLOADING YOUR FILE...";

      interval = setInterval(() => {
        progress += Math.floor(Math.random() * 15) + 5;

        if (progress >= 100) {
          progress = 100;
          clearInterval(interval);
          $("#progress").textContent = "100%";
          $("#status").textContent = "UPLOAD COMPLETE. FILE ACCEPTED.";
          say("WE HAVE RECEIVED YOUR FILE. THANK YOU.");
          later(pledge, 1500);
        } else {
          $("#progress").textContent = progress + "%";

          if (progress > 70) {
            $("#status").textContent = "WHY IS THIS TAKING SO LONG?";
          }
        }
      }, 500);
    };
}

function terms() {
    let n = 0;

    show(
      "TERMS OF AGREEMENT",
      '<p>BY CONTINUING, YOU AGREE THAT THIS SYSTEM MAY ACCESS YOUR SUBMISSION HISTORY.</p><p>YOU CANNOT WITHDRAW YOUR AGREEMENT.</p><label><input type="checkbox" id="c"> I UNDERSTAND</label><p><button id="n">CONTINUE</button></p>',
    );

    const c = $("#c");

    c.onchange = () => {
      if (c.checked && n < 4) {
        n++;

        later(() => {
          c.checked = false;
          say(
            [
              "AGREEMENT REJECTED.",
              "YOU MISSED A CLAUSE.",
              "WE HAVE NOT FINISHED.",
              "YOU AGREED LAST TIME.",
            ][n - 1],
          );
        }, 600);
      }
    };

    $("#n").onclick = () => {
      if (c.checked) {
        say("AGREEMENT RECORDED.");
        later(captcha, 1200);
      } else {
        fail("YOU MUST ACCEPT THE AGREEMENT.");
      }
    };
}

function captcha() {
    let ok = 0;

    show(
      "HUMAN VERIFICATION",
      '<p id="q">SELECT ALL SQUARES CONTAINING YOURSELF.</p><div class="grid">' +
        '<button aria-pressed="false" aria-label="Unknown square"></button>'.repeat(
          9,
        ) +
        '</div><button id="n">VERIFY</button>',
    );

    const g = [...document.querySelectorAll(".grid button")];

    g.forEach((b, i) => {
      b.onclick = () => {
        b.setAttribute(
          "aria-pressed",
          b.getAttribute("aria-pressed") !== "true",
        );

        if (i === 4) {
          say("WHY DID YOU SELECT THAT ONE?");
        }
      };
    });

    $("#n").onclick = () => {
      if (g.some((b) => b.getAttribute("aria-pressed") === "true")) {
        fail("INCORRECT. WE COULD NOT FIND YOU.");
        g.forEach((b) => b.setAttribute("aria-pressed", false));
      } else if (!ok++) {
        $("#q").textContent =
          "SELECT ALL SQUARES CONTAINING YOUR LAST MEMORY.";
        say("THAT WAS NOT THE ANSWER WE EXPECTED.");
      } else if (!expired) {
        expired = true;
        say("VERIFICATION COMPLETE. SESSION TERMINATED.");
        later(expire, 1500);
      } else {
        still();
      }
    };
}

function pledge() {
    let helped = 0;
    let armed = true;

    show(
      "IDENTITY DECLARATION",
      '<p>TYPE THE FOLLOWING: <b>I DID THIS MYSELF</b></p><p>DO NOT COPY. WE ARE WATCHING.</p><input id="t" autocomplete="off" aria-label="Declaration"><p><button id="n">CONFIRM IDENTITY</button></p>',
    );

    const t = $("#t");

    t.onpaste = (e) => {
      e.preventDefault();
      say("COPYING DETECTED. INTERESTING.");
    };

    t.oninput = () => {
      if (t.value.length < 15) {
        armed = true;
      } else if (armed && helped < 3) {
        armed = false;

        t.value = [
          "I DID THIS MYSELF",
          "YOU DID NOT WRITE THIS",
          "WE KNOW WHO DID",
        ][helped];

        say(
          [
            "AUTOCORRECT HAS BEEN ENABLED.",
            "THAT IS NOT WHAT YOU TYPED.",
            "STOP PRETENDING.",
          ][helped++],
        );
      }
    };

    $("#n").onclick = () => {
      if (t.value.trim().toLowerCase() === "i did this myself") {
        say("DECLARATION ACCEPTED. WE WILL VERIFY THAT.");
        later(terms, 1500);
      } else {
        fail("FALSE DECLARATION DETECTED.");
      }
    };
}

function expire() {
    show(
      "SESSION TERMINATED",
      '<p>Your session has expired. Your progress has been erased. We will remember this attempt.</p><button id="n">LOG IN AGAIN</button>',
    );
    $("#n").onclick = roll;
}

function still() {
    let s = 6;
    let resets = 0;

    show(
      "MOVEMENT VERIFICATION",
      '<p>Remain still. We are monitoring your activity.</p><p class="big" id="v">6</p>',
    );

    const poke = () => {
      if (s < 6 && resets < 5) {
        s = 6;
        $("#v").textContent = s;
        fail(
          [
            "MOVEMENT DETECTED.",
            "WE SAW THAT.",
            "DO NOT MOVE.",
            "BREATHING IS PERMITTED. FOR NOW.",
            "LAST WARNING.",
          ][resets++],
        );
      }
    };

    const ev = ["pointermove", "pointerdown", "keydown", "wheel"];
    ev.forEach((e) => addEventListener(e, poke));
    off = () => ev.forEach((e) => removeEventListener(e, poke));

    const tick = () => {
      $("#v").textContent = --s;
      s > 0 ? later(tick, 1000) : submit();
    };

    later(tick, 1000);
}

function submit() {
    sure = 0;
    $("#ask b").textContent = "Are you sure you don’t want to not submit?";

    show(
      "FINAL AUTHORIZATION",
      '<p>One button. You know what to do.</p><div id="arena"><button id="go">SUBMIT</button></div>',
    );

    const b = $("#go");

    const decoy = (label) => {
      const d = document.createElement("button");
      d.className = "decoy";
      d.textContent = label;
      d.style.left = Math.random() * 70 + "%";
      d.style.top = Math.random() * 75 + "%";
      d.onclick = () => fail("THAT BUTTON WAS NEVER FOR YOU.");
      $("#arena").prepend(d);
    };

    const flee = () => {
      dodges++;
      b.style.left = Math.random() * 70 + "%";
      b.style.top = Math.random() * 75 + "%";
      b.style.transform =
        "scale(" + Math.max(0.7, 1 - dodges * 0.03) + ")";

      if (dodges === 3 || dodges === 6) decoy("SUBMIT");
      if (dodges === 9) decoy("SUBRNIT");

      say(
        [
          "YOU MISSED.",
          "SO CLOSE.",
          "WE SAW THAT.",
          "SOMEONE ELSE SUBMITTED YESTERDAY.",
          "IS YOUR MOUSE MALFUNCTIONING?",
          "THE CLOCK IS STILL RUNNING.",
          "YOU ALMOST HAD IT.",
          "WE CHANGED OUR MINDS.",
          "WE LIED.",
          "STILL HERE?",
          "THIS IS GETTING SAD.",
          "FINE. PRESS IT.",
        ][Math.min(dodges, 12) - 1],
      );
    };

    b.onpointerenter = (e) => {
      if (e.pointerType === "mouse" && dodges < 12) flee();
    };

    b.onclick = () =>
      dodges < 12 ? flee() : $("#ask").showModal();
}

setInterval(() => {
    if (!done) {
      $("#nag").textContent = [
        "YOUR CLASSMATE SUBMITTED 3 DAYS AGO.",
        "PROFESSOR IS WATCHING.",
        "BATTERY LEVEL: 4%.",
        "SYSTEM UPDATE PENDING.",
        'GROUP MEMBER: "SEND ME YOUR ASSIGNMENT."',
        "YOU HAVE BEEN HERE BEFORE.",
      ][(Math.random() * 6) | 0];
    }
}, 7000);

$("#a").onclick = () => {
    $("#ask").close();
    fail("SUBMISSION CANCELLED. WE WILL TRY AGAIN.");
};

$("#b").onclick = () => {
    if (!sure++) {
      $("#ask b").textContent = "WOULD YOU LIKE TO UNDO NOT CANCELLING?";
      $("#ask").append($("#a"));
    } else {
      reveal();
    }
};

function reveal() {
    run++;
    done = true;
    off();
    $("#nag").textContent = "";
    if ($("#ask").open) $("#ask").close();

    $("#stage").innerHTML = `<div class="stamp">NOT SUBMITTED</div><h2>IT WAS A PRANK.</h2><p><b>Nothing was uploaded. Open your college’s real portal and submit your assignment now.</b></p><p>You spent ${
      ((Date.now() - start) / 1000) | 0
    } seconds here, chased the button ${dodges} times and got rejected ${fails} times.</p><button id="again">SUFFER AGAIN</button>`;

    say("");
    $("#again").onclick = begin;
}

function begin() {
    run++;
    done = false;
    left = 300;
    dodges = 0;
    fails = 0;
    expired = false;
    start = Date.now();
    draw();
    roll();
}

begin();
