(function () {
  "use strict";

  function initRangeGame(game) {
    var canvas = game.querySelector(".range-canvas");
    var context = canvas.getContext("2d");
    var status = game.querySelector("[data-range-status]");
    var countLabel = game.querySelector("[data-target-count]");
    var progress = game.querySelector(".range-progress");
    var progressFill = progress.querySelector("span");
    var fireButton = game.querySelector("[data-fire]");
    var weaponButtons = Array.prototype.slice.call(game.querySelectorAll("[data-weapon]"));
    var profile = document.querySelector("[data-profile-content]");
    var score = 0;
    var weaponName = "sheriff";
    var target = null;
    var bullets = [];
    var particles = [];
    var aim = { x: canvas.clientWidth * 0.8, y: canvas.clientHeight * 0.48 };
    var width = canvas.clientWidth;
    var height = canvas.clientHeight;
    var lastShot = -Infinity;
    var spawnAt = 0;
    var previousFrame = 0;
    var completed = false;
    var flashUntil = 0;
    var weapons = {
      sheriff: { delay: 390, speed: 760, damage: 1, color: "#e7a184", barrel: 39, size: 5 },
      vandal: { delay: 125, speed: 980, damage: 1, color: "#96c1a0", barrel: 60, size: 4 },
      operator: { delay: 760, speed: 2300, damage: 2, color: "#a9c5e8", barrel: 83, size: 5 }
    };

    function resizeCanvas() {
      var bounds = canvas.getBoundingClientRect();
      var ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = bounds.width;
      height = bounds.height;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      aim.x = Math.min(aim.x, width * 0.92);
      aim.y = Math.min(aim.y, height * 0.88);
    }

    function pointerPosition(event) {
      var bounds = canvas.getBoundingClientRect();
      aim.x = event.clientX - bounds.left;
      aim.y = event.clientY - bounds.top;
    }

    function setStatus(message) {
      status.textContent = message;
    }

    function revealProfile(message) {
      if (completed) {
        return;
      }

      completed = true;
      target = null;
      bullets = [];
      setStatus(message);
      game.querySelectorAll("button").forEach(function (button) {
        if (button.hasAttribute("data-weapon") || button.hasAttribute("data-fire")) {
          button.disabled = true;
        }
      });

      profile.hidden = false;
      window.requestAnimationFrame(function () {
        profile.classList.add("is-visible");
      });
      window.setTimeout(function () {
        profile.scrollIntoView({
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
          block: "start"
        });
      }, 450);
    }

    function chooseWeapon(name) {
      if (completed) {
        return;
      }
      weaponName = name;
      weaponButtons.forEach(function (button) {
        button.setAttribute("aria-pressed", String(button.getAttribute("data-weapon") === name));
      });
      setStatus(name === "operator" ? "Operator selected — one shot clears a target." : name === "vandal" ? "Vandal selected — rapid fire." : "Sheriff selected — balanced fire.");
    }

    function spawnTarget(now) {
      var radius = Math.max(20, Math.min(29, width * 0.035));
      target = {
        baseX: width * (0.66 + Math.random() * 0.23),
        x: 0,
        y: height * (0.25 + Math.random() * 0.5),
        radius: radius,
        health: 2,
        phase: Math.random() * Math.PI * 2,
        born: now
      };
      target.x = target.baseX;
      setStatus("Target in range. Take your shot.");
    }

    function characterOrigin() {
      return { x: width * 0.18 + 34, y: height * 0.78 - 54 };
    }

    function fire() {
      var now = performance.now();
      if (completed) {
        return;
      }
      var weapon = weapons[weaponName];
      if (now - lastShot < weapon.delay) {
        return;
      }
      lastShot = now;
      var origin = characterOrigin();
      var angle = Math.atan2(aim.y - origin.y, aim.x - origin.x);
      var startX = origin.x + Math.cos(angle) * (weapon.barrel + 4);
      var startY = origin.y + Math.sin(angle) * (weapon.barrel + 4);
      bullets.push({
        x: startX,
        y: startY,
        vx: Math.cos(angle) * weapon.speed,
        vy: Math.sin(angle) * weapon.speed,
        damage: weapon.damage,
        size: weapon.size,
        color: weapon.color,
        life: 1.5
      });
      flashUntil = now + (weaponName === "operator" ? 105 : 55);
    }

    function addImpact(x, y, color) {
      for (var index = 0; index < 9; index += 1) {
        var angle = Math.random() * Math.PI * 2;
        var speed = 25 + Math.random() * 100;
        particles.push({
          x: x,
          y: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0.38 + Math.random() * 0.35,
          color: color
        });
      }
    }

    function drawBackground(now) {
      var sky = context.createLinearGradient(0, 0, 0, height);
      sky.addColorStop(0, "#1c2420");
      sky.addColorStop(0.7, "#20251f");
      sky.addColorStop(1, "#141916");
      context.fillStyle = sky;
      context.fillRect(0, 0, width, height);

      context.strokeStyle = "rgba(201, 211, 192, 0.055)";
      context.lineWidth = 1;
      for (var x = 0; x < width; x += 38) {
        context.beginPath();
        context.moveTo(x, 0);
        context.lineTo(x, height);
        context.stroke();
      }
      for (var y = 22; y < height; y += 38) {
        context.beginPath();
        context.moveTo(0, y);
        context.lineTo(width, y);
        context.stroke();
      }

      var floorY = height * 0.86;
      context.fillStyle = "#191e1a";
      context.fillRect(0, floorY, width, height - floorY);
      context.strokeStyle = "rgba(206, 214, 198, 0.13)";
      context.beginPath();
      context.moveTo(0, floorY);
      context.lineTo(width, floorY);
      context.stroke();
      context.fillStyle = "rgba(225, 228, 213, 0.3)";
      context.font = "8px monospace";
      context.fillText("RANGE  /  05", 16, 20);
      context.fillStyle = "rgba(225, 228, 213, 0.16)";
      context.fillText("LIVE FIRE", width - 63, 20);

      var glowX = width * 0.78 + Math.sin(now / 1700) * 10;
      var glow = context.createRadialGradient(glowX, height * 0.38, 4, glowX, height * 0.38, width * 0.27);
      glow.addColorStop(0, "rgba(196, 111, 77, 0.11)");
      glow.addColorStop(1, "rgba(196, 111, 77, 0)");
      context.fillStyle = glow;
      context.fillRect(width * 0.43, 0, width * 0.57, height * 0.78);
    }

    function drawCharacter() {
      var baseX = width * 0.18;
      var baseY = height * 0.86;
      var origin = characterOrigin();
      var weapon = weapons[weaponName];
      var angle = Math.atan2(aim.y - origin.y, aim.x - origin.x);

      context.fillStyle = "rgba(0, 0, 0, 0.28)";
      context.beginPath();
      context.ellipse(baseX + 5, baseY + 1, 37, 6, 0, 0, Math.PI * 2);
      context.fill();

      context.strokeStyle = "#343b36";
      context.lineWidth = 11;
      context.lineCap = "round";
      context.beginPath();
      context.moveTo(baseX - 7, baseY - 30);
      context.lineTo(baseX - 13, baseY - 6);
      context.lineTo(baseX - 21, baseY - 2);
      context.moveTo(baseX + 9, baseY - 30);
      context.lineTo(baseX + 14, baseY - 7);
      context.lineTo(baseX + 23, baseY - 2);
      context.stroke();

      context.fillStyle = "#d8d1c3";
      context.fillRect(baseX - 28, baseY - 4, 17, 5);
      context.fillRect(baseX + 15, baseY - 4, 17, 5);
      context.fillStyle = "#34423c";
      context.beginPath();
      context.moveTo(baseX - 17, baseY - 72);
      context.lineTo(baseX + 13, baseY - 72);
      context.lineTo(baseX + 21, baseY - 32);
      context.lineTo(baseX + 12, baseY - 25);
      context.lineTo(baseX - 13, baseY - 25);
      context.lineTo(baseX - 22, baseY - 34);
      context.closePath();
      context.fill();
      context.fillStyle = "#667269";
      context.fillRect(baseX - 4, baseY - 68, 4, 37);
      context.fillStyle = "#d8b99d";
      context.fillRect(baseX - 4, baseY - 82, 9, 12);
      context.beginPath();
      context.arc(baseX + 1, baseY - 93, 14, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = "#282b28";
      context.beginPath();
      context.moveTo(baseX - 13, baseY - 96);
      context.lineTo(baseX - 8, baseY - 109);
      context.lineTo(baseX + 5, baseY - 111);
      context.lineTo(baseX + 15, baseY - 103);
      context.lineTo(baseX + 14, baseY - 95);
      context.closePath();
      context.fill();
      context.fillStyle = "#3e4740";
      context.fillRect(baseX - 16, baseY - 67, 9, 22);

      context.strokeStyle = "#d8b99d";
      context.lineWidth = 7;
      context.beginPath();
      context.moveTo(baseX + 11, baseY - 64);
      context.lineTo(origin.x - 3, origin.y + 2);
      context.lineTo(origin.x + Math.cos(angle) * 11, origin.y + Math.sin(angle) * 11);
      context.stroke();
      context.beginPath();
      context.moveTo(baseX - 13, baseY - 61);
      context.lineTo(baseX + 3, baseY - 48);
      context.lineTo(origin.x - 6, origin.y + 7);
      context.stroke();

      context.save();
      context.translate(origin.x, origin.y);
      context.rotate(angle);
      context.fillStyle = "#202521";
      context.fillRect(0, -5, weapon.barrel, 10);
      context.fillStyle = weapon.color;
      context.fillRect(weapon.barrel * 0.44, -5, weapon.barrel * 0.25, 10);
      context.fillStyle = "#111512";
      context.fillRect(weapon.barrel - 4, -3, 10, 6);
      context.fillRect(9, 2, 8, 12);
      if (weaponName === "operator") {
        context.fillStyle = "#66736a";
        context.fillRect(weapon.barrel * 0.38, -10, 20, 5);
      }
      context.restore();

      if (performance.now() < flashUntil) {
        context.fillStyle = weapon.color;
        context.shadowBlur = 14;
        context.shadowColor = weapon.color;
        context.beginPath();
        context.arc(origin.x + Math.cos(angle) * weapon.barrel, origin.y + Math.sin(angle) * weapon.barrel, weaponName === "operator" ? 5 : 3, 0, Math.PI * 2);
        context.fill();
        context.shadowBlur = 0;
      }
    }

    function drawTarget(now) {
      if (!target) {
        return;
      }
      target.x = target.baseX + Math.sin(now / 640 + target.phase) * 9;
      var pulse = 1 + Math.sin(now / 180) * 0.04;
      context.save();
      context.translate(target.x, target.y);
      context.scale(pulse, pulse);
      context.shadowBlur = 18;
      context.shadowColor = "rgba(221, 130, 94, .35)";
      context.strokeStyle = "#e08a69";
      context.lineWidth = 2;
      context.beginPath();
      context.arc(0, 0, target.radius, 0, Math.PI * 2);
      context.stroke();
      context.shadowBlur = 0;
      context.strokeStyle = "rgba(232, 199, 177, .72)";
      context.lineWidth = 1;
      context.beginPath();
      context.arc(0, 0, target.radius * 0.66, 0, Math.PI * 2);
      context.stroke();
      context.fillStyle = "#dd8768";
      context.beginPath();
      context.arc(0, 0, Math.max(4, target.radius * 0.23), 0, Math.PI * 2);
      context.fill();
      context.strokeStyle = "rgba(233, 199, 177, .46)";
      context.beginPath();
      context.moveTo(-target.radius - 6, 0);
      context.lineTo(target.radius + 6, 0);
      context.moveTo(0, -target.radius - 6);
      context.lineTo(0, target.radius + 6);
      context.stroke();
      for (var pip = 0; pip < 2; pip += 1) {
        context.fillStyle = pip < target.health ? "#e4a080" : "#59605a";
        context.fillRect(-6 + pip * 9, target.radius + 9, 5, 2);
      }
      context.restore();
    }

    function updateProjectiles(delta) {
      bullets = bullets.filter(function (bullet) {
        bullet.x += bullet.vx * delta;
        bullet.y += bullet.vy * delta;
        bullet.life -= delta;

        if (target && Math.hypot(bullet.x - target.x, bullet.y - target.y) < target.radius + bullet.size) {
          target.health -= bullet.damage;
          addImpact(bullet.x, bullet.y, bullet.color);
          if (target.health <= 0) {
            addImpact(target.x, target.y, "#e8a180");
            score += 1;
            countLabel.textContent = String(score).padStart(2, "0");
            progress.setAttribute("aria-valuenow", String(score));
            progressFill.style.width = (score * 20) + "%";
            target = null;
            spawnAt = performance.now() + 430;
            if (score === 5) {
              revealProfile("Five targets cleared. Profile unlocked.");
            } else {
              setStatus("Target cleared. " + (5 - score) + " to go.");
            }
          } else {
            setStatus("Hit confirmed. One more shot.");
          }
          return false;
        }

        return bullet.life > 0 && bullet.x > -20 && bullet.x < width + 20 && bullet.y > -20 && bullet.y < height + 20;
      });
    }

    function updateParticles(delta) {
      particles = particles.filter(function (particle) {
        particle.x += particle.vx * delta;
        particle.y += particle.vy * delta;
        particle.life -= delta;
        return particle.life > 0;
      });
    }

    function drawParticles() {
      particles.forEach(function (particle) {
        context.globalAlpha = Math.min(1, particle.life * 2);
        context.fillStyle = particle.color;
        context.fillRect(particle.x, particle.y, 3, 3);
      });
      context.globalAlpha = 1;
    }

    function drawBullets() {
      bullets.forEach(function (bullet) {
        context.strokeStyle = bullet.color;
        context.lineWidth = bullet.size;
        context.lineCap = "round";
        context.globalAlpha = weaponName === "operator" ? 0.86 : 0.68;
        context.beginPath();
        context.moveTo(bullet.x, bullet.y);
        context.lineTo(bullet.x - bullet.vx * 0.018, bullet.y - bullet.vy * 0.018);
        context.stroke();
      });
      context.globalAlpha = 1;
    }

    function drawCrosshair() {
      context.save();
      context.strokeStyle = "rgba(241, 238, 221, .8)";
      context.lineWidth = 1;
      context.beginPath();
      context.arc(aim.x, aim.y, 8, 0, Math.PI * 2);
      context.moveTo(aim.x - 13, aim.y);
      context.lineTo(aim.x - 5, aim.y);
      context.moveTo(aim.x + 5, aim.y);
      context.lineTo(aim.x + 13, aim.y);
      context.moveTo(aim.x, aim.y - 13);
      context.lineTo(aim.x, aim.y - 5);
      context.moveTo(aim.x, aim.y + 5);
      context.lineTo(aim.x, aim.y + 13);
      context.stroke();
      context.restore();
    }

    function frame(now) {
      if (document.hidden) {
        previousFrame = now;
        window.requestAnimationFrame(frame);
        return;
      }

      var delta = previousFrame ? Math.min((now - previousFrame) / 1000, 0.04) : 0;
      previousFrame = now;
      if (!completed) {
        if (!target && now >= spawnAt) {
          spawnTarget(now);
        }
        updateProjectiles(delta);
        updateParticles(delta);
      }
      drawBackground(now);
      drawTarget(now);
      drawCharacter();
      drawBullets();
      drawParticles();
      drawCrosshair();
      window.requestAnimationFrame(frame);
    }

    game.querySelectorAll("[data-weapon]").forEach(function (button) {
      button.addEventListener("click", function () {
        chooseWeapon(button.getAttribute("data-weapon"));
      });
    });
    canvas.addEventListener("pointermove", pointerPosition);
    canvas.addEventListener("pointerdown", function (event) {
      if (event.button !== 0) {
        return;
      }
      pointerPosition(event);
      canvas.focus();
      fire();
    });
    canvas.addEventListener("keydown", function (event) {
      if (event.code === "Space" || event.code === "Enter") {
        event.preventDefault();
        fire();
      }
    });
    fireButton.addEventListener("click", fire);
    game.querySelector("[data-skip-game]").addEventListener("click", function () {
      revealProfile("Profile unlocked. Game skipped.");
    });
    if (window.ResizeObserver) {
      new ResizeObserver(resizeCanvas).observe(canvas);
    } else {
      window.addEventListener("resize", resizeCanvas);
    }
    resizeCanvas();
    window.requestAnimationFrame(frame);
  }

  function initGuessGame(game) {
    var form = game.querySelector(".guess-form");
    var input = form.querySelector("input");
    var message = game.querySelector(".game-message");
    var resetButton = game.querySelector(".game-reset");
    var answer = Math.floor(Math.random() * 10) + 1;
    var attempts = 0;

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var guess = Number(input.value);

      if (!Number.isInteger(guess) || guess < 1 || guess > 10) {
        message.textContent = "Enter a whole number from 1 to 10.";
        message.removeAttribute("data-state");
        input.focus();
        return;
      }

      attempts += 1;
      if (guess === answer) {
        message.textContent = "That’s it — you got it in " + attempts + (attempts === 1 ? " try." : " tries.");
        message.setAttribute("data-state", "success");
        form.hidden = true;
        resetButton.hidden = false;
      } else {
        message.textContent = guess < answer ? "A little higher. Try again." : "A little lower. Try again.";
        message.removeAttribute("data-state");
        input.select();
      }
    });

    resetButton.addEventListener("click", function () {
      answer = Math.floor(Math.random() * 10) + 1;
      attempts = 0;
      input.value = "";
      message.textContent = "Ready when you are.";
      message.removeAttribute("data-state");
      form.hidden = false;
      resetButton.hidden = true;
      input.focus();
    });
  }

  var rangeGame = document.querySelector("[data-range-game]");
  var guessGame = document.querySelector("[data-game]");
  if (rangeGame) {
    initRangeGame(rangeGame);
  }
  if (guessGame) {
    initGuessGame(guessGame);
  }
}());
