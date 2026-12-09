(function () {
  "use strict";

  var game = document.querySelector("[data-game]");
  if (!game) {
    return;
  }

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
}());
