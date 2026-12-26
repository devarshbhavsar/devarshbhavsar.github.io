# Flow — EARS Specs

Design: `flow-design.md`. Stop names (calendar, laptop, event, chat, buckets, lineage, machine, airport, contact) are the journey's stops in order, defined in `../journey-design.md`. "Full-motion mode", "reduced-motion mode" and "no-script mode" are the three presentation modes defined in `flow-design.md § Presentation modes`. A "catch point" is a stop's scroll position defined in `flow-design.md § Catch points and the scroll style`: a hold stop's hold point, the laptop stop at progress 0.6, the event stop at progress 0.375, and any other scrubbed stop at its start. A "scroll gesture" is one wheel or trackpad gesture (wheel input in one direction with no gap of 80 milliseconds or more; see JOURNEY-FLOW-CATCH-010), one touch from finger-down to finger-up with its momentum, or one press of a scrolling key (arrow keys, Page Up, Page Down, Space, Home, End) with its repeats while held. The "scroll style" is the setting defined there, Step or Scrub. A "Step glide" is the smooth scroll the site starts in the Step style to take the visitor to a catch point.

## Stop kinds

- [x] **JOURNEY-FLOW-KIND-001**: While the page is in full-motion mode, the site shall drive the scene of each scrubbed stop (laptop, event, buckets, lineage, machine, airport) with a progress value from 0 to 1 set by the visitor's scroll position within that stop's stretch of scroll.
- [x] **JOURNEY-FLOW-KIND-002**: While the page is in full-motion mode, when the visitor scrolls upward within a scrubbed stop, the site shall lower that stop's progress value so its scene plays backward.
- [x] **JOURNEY-FLOW-KIND-003**: While the page is in full-motion mode, the site shall size each scrubbed stop's stretch of scroll from the scroll length that stop declares.
- [x] **JOURNEY-FLOW-KIND-004**: While the page is in full-motion mode, when the visitor reaches a hold stop (calendar, chat, contact), the site shall let that stop's scene play its interaction at its own pace, independent of the scroll position.

## The sideways camera

"The strip" is the sideways row of places, one screen wide each and one per stop in journey order, that full-motion mode shows the stops on; "a stage" is the screen-sized picture of one stop (`flow-design.md § The sideways camera`). "Where a stage would sit if stacked" is the distance below the top of the window (negative above it) that the stage would have if the stops were laid out top to bottom, each with its stretch of scroll and its stage held at the top of the window through that stretch.

- [x] **JOURNEY-FLOW-CAMERA-001**: While the page is in full-motion mode, the site shall keep each stage's top edge at the top of the window, within 1 pixel.
- [x] **JOURNEY-FLOW-CAMERA-002**: While the page is in full-motion mode and no stop is steering the view, the site shall place each stage other than that of a stop that steers the view, that is on screen, partly on screen or touching the screen's edge sideways from the window's left edge by where it would sit if stacked, scaled by the window's width divided by its height, to the right for a stage that would sit below the window's top and to the left for one that would sit above it, within 2 pixels.
- [x] **JOURNEY-FLOW-CAMERA-003**: While the page is in full-motion mode, the site shall keep the page's vertical scroll length and every catch point's scroll position the same as if the stops were stacked top to bottom.
- [x] **JOURNEY-FLOW-CAMERA-004**: While the page is in full-motion mode, the site shall keep the visitor from scrolling the strip directly by wheel, trackpad, touch, keyboard or scrollbar.
- [x] **JOURNEY-FLOW-CAMERA-005**: While the page is in full-motion mode, the site shall rest each stage that is not on screen at its own place on the strip, so that scrolling the strip to that place shows it.
- [x] **JOURNEY-FLOW-CAMERA-006**: While the page is in full-motion mode, when find-in-page scrolls the strip to text on a stop other than the one on screen, the site shall move the scroll position to that stop's catch point without a glide and put the strip back in step, so the found text is on screen.
- [x] **JOURNEY-FLOW-CAMERA-007**: While the page is in full-motion mode, when the Tab key moves keyboard focus to an element that is not fully on screen, the site shall glide to the catch point of the stop holding that element, in one glide however many stops away it is.
- [x] **JOURNEY-FLOW-CAMERA-009**: While the page is in full-motion mode, when keyboard focus moves by any means other than the Tab key, including a pointer click, the site shall not move the scroll position because of it.
- [x] **JOURNEY-FLOW-CAMERA-011**: While the page is in full-motion mode and a stop that steers the view is between its progress 0 and 1, the site shall move every stage sideways by the same distance, keeping each stage on screen, partly on screen or touching the screen's edge one screen width to the right of the stage before it, within 2 pixels.
- [x] **JOURNEY-FLOW-CAMERA-012**: While the page is in full-motion mode and a stop that steers the view is at its progress 0 or 1, the site shall place every stage other than that stop's own where JOURNEY-FLOW-CAMERA-002 places it, within 2 pixels.
- [x] **JOURNEY-FLOW-CAMERA-013**: While the page is in full-motion mode, the site shall keep the stage of a stop that steers the view one screen width to the right of the previous stop's stage whenever that stage is on screen, partly on screen or touching the screen's edge, and one screen width to the left of the next stop's stage whenever that one is, within 2 pixels.
- [x] **JOURNEY-FLOW-CAMERA-008**: While the page is in reduced-motion mode or the no-script presentation, the site shall lay the stops out top to bottom as an ordinary page, without holding or moving any stage sideways.

## Gates

- [x] **JOURNEY-FLOW-GATE-001**: While the calendar gate or the chat gate is set to Required and is not yet completed, in full-motion or reduced-motion mode, the site shall prevent the visitor from scrolling past that hold point by wheel, trackpad, touch, keyboard or scrollbar.
- [x] **JOURNEY-FLOW-GATE-002**: While the calendar gate or the chat gate is set to Required and is not yet completed, the site shall keep keyboard focus from moving past that hold point, while letting the Tab key reach the gate's own controls.
- [x] **JOURNEY-FLOW-GATE-003**: While the page is in reduced-motion mode, when the visitor uses the browser's find-in-page to locate text past an uncompleted gate, the site shall let the browser scroll to that text.
- [x] **JOURNEY-FLOW-GATE-018**: If find-in-page moves the visitor past an uncompleted calendar or chat gate, in full-motion or reduced-motion mode, then the site shall treat that gate as completed for scrolling and leave the visitor's data unchanged.
- [x] **JOURNEY-FLOW-GATE-004**: The site shall keep content past an uncompleted gate readable by screen readers.
- [x] **JOURNEY-FLOW-GATE-005**: When the visitor activates "learn more" on the calendar stop, the site shall mark the calendar gate completed.
- [x] **JOURNEY-FLOW-GATE-006**: When the calendar gate is completed in full-motion mode, the site shall smoothly scroll the visitor to the laptop stop's progress 0.6, where its device settles.
- [x] **JOURNEY-FLOW-GATE-021**: When the calendar gate is completed in full-motion mode, the site shall take between 1.2 and 1.8 seconds for the smooth scroll to the laptop stop.
- [x] **JOURNEY-FLOW-GATE-007**: When the calendar gate is completed in reduced-motion mode, the site shall move the visitor to the start of the laptop stop without a smooth scroll.
- [x] **JOURNEY-FLOW-GATE-008**: When the chat stop reports its interaction completed, after the visitor's name is accepted or the visitor chooses Guest, the site shall mark the chat gate completed.
- [x] **JOURNEY-FLOW-GATE-025**: When the chat stop reports its interaction completed in full-motion mode while the event stop's progress is at least 0.5 (the scroll position is in the pan into the chat or at the chat stop), the site shall glide the visitor to the buckets stop's catch point as one Step gesture does.
- [x] **JOURNEY-FLOW-GATE-026**: When the chat stop reports its interaction completed in reduced-motion mode while the scroll position is within the chat stop's section, the site shall move the visitor to the start of the buckets stop without a smooth scroll.
- [x] **JOURNEY-FLOW-GATE-027**: If the chat stop reports its interaction completed while the event stop's progress is below 0.5 in full-motion mode, or while the scroll position is before the chat stop's section in reduced-motion mode, then the site shall mark the chat gate completed and leave the scroll position where it is.
- [x] **JOURNEY-FLOW-GATE-028**: If a popup is open when JOURNEY-FLOW-GATE-025 or JOURNEY-FLOW-GATE-026 would move the visitor, then the site shall wait and move the visitor as that spec says when the popup closes.
- [x] **JOURNEY-FLOW-GATE-029**: When the visitor arrives at the buckets stop by the move in JOURNEY-FLOW-GATE-025 or JOURNEY-FLOW-GATE-026, the site shall move keyboard focus to the buckets stop's section without scrolling the page.
- [x] **JOURNEY-FLOW-GATE-023**: When the visitor starts a forward wheel or trackpad gesture (down or right), touch drag or scrolling key press while the scroll position is at the chat stop's hold point and the chat gate is not completed, the site shall tell the chat stop that the visitor tried to continue, once per gesture.
- [x] **JOURNEY-FLOW-GATE-011**: While the scroll style is Scrub, if the visitor scrolls while the site is smoothly scrolling them after a completed gate, then the site shall stop the smooth scroll where it is and follow the visitor's scroll.
- [x] **JOURNEY-FLOW-GATE-012**: The site shall control the calendar gate and the chat gate each by a single setting whose value is either Required or Scroll past.
- [x] **JOURNEY-FLOW-GATE-013**: The site shall ship with both the calendar gate setting and the chat gate setting set to Required.
- [x] **JOURNEY-FLOW-GATE-014**: Where the calendar gate is set to Scroll past, when the visitor scrolls beyond the calendar stop before activating "learn more", the site shall start the journey as if "learn more" had been activated.
- [x] **JOURNEY-FLOW-GATE-015**: Where the chat gate is set to Scroll past, when the visitor scrolls beyond the chat stop before submitting a name or choosing Guest, the site shall continue the journey as if the visitor had chosen Guest.
- [x] **JOURNEY-FLOW-GATE-019**: When the calendar gate or the chat gate is completed by scrolling past it under the Scroll past setting, the site shall not start a smooth scroll to the next stop.
- [x] **JOURNEY-FLOW-GATE-016**: Once the calendar gate or the chat gate is completed, the site shall allow scrolling past that hold point in both directions for the rest of the page load, with the hold point still a catch point (JOURNEY-FLOW-CATCH-001).
- [x] **JOURNEY-FLOW-GATE-017**: The site shall end the page at the contact stop, with no journey content after it, in every presentation mode.

## The scroll-to-continue pill

"The pill" is the floating "Scroll to continue" button with a right-pointing chevron inside it after the words (`flow-design.md § The scroll-to-continue pill`).

- [x] **JOURNEY-FLOW-PILL-001**: While the page is in full-motion mode, when the scroll position has stayed on a catch point for 0.4 seconds, the site shall show the pill against the right edge of the screen with its vertical center within 2 percent of the screen's height of the screen's middle, except as JOURNEY-FLOW-PILL-002 says.
- [x] **JOURNEY-FLOW-PILL-002**: The site shall not show the pill at the calendar stop's catch point, at the contact stop's catch point, or at the chat stop's catch point while the chat gate is not completed.
- [x] **JOURNEY-FLOW-PILL-003**: When the scroll position moves off the catch point the pill was shown at, the site shall hide the pill within 0.2 seconds.
- [x] **JOURNEY-FLOW-PILL-004**: When the visitor activates the pill, the site shall glide to the next catch point as one Step gesture does.
- [x] **JOURNEY-FLOW-PILL-005**: The site shall make the pill a button named "Scroll to continue" that can be reached and activated from the keyboard.
- [x] **JOURNEY-FLOW-PILL-006**: While the page is in reduced-motion or no-script mode, the site shall not show the pill.
- [x] **JOURNEY-FLOW-PILL-007**: The site shall fill the pill in the `surface` role at between 75% and 90% opacity, with an `ink` outline, and draw its text and chevron in the `ink` role.
- [x] **JOURNEY-FLOW-PILL-008**: While the screen is at least 600 pixels wide, the site shall draw the pill's chevron pointing right, inside the pill, after its words.
- [x] **JOURNEY-FLOW-PILL-009**: While the screen is narrower than 600 pixels, the site shall show the pill as only its right-pointing chevron in a circle, keeping its name "Scroll to continue" for screen readers.

## Catch points

- [x] **JOURNEY-FLOW-CATCH-001**: While the page is in full-motion mode and the scroll style is Scrub, when a scroll gesture would move the scroll position past a catch point, the site shall stop the scroll position on that catch point.
- [x] **JOURNEY-FLOW-CATCH-002**: While the page is in full-motion mode, the scroll style is Scrub, and a scroll gesture has been stopped on a catch point, the site shall keep the scroll position on that catch point for the rest of that gesture.
- [x] **JOURNEY-FLOW-CATCH-003**: While the page is in full-motion mode and the scroll style is Scrub, when a new scroll gesture starts on a catch point, the site shall let the scroll position move past that catch point, as far as the next catch point in the gesture's direction.
- [x] **JOURNEY-FLOW-CATCH-004**: While the page is in full-motion mode and the scroll style is Scrub, the site shall stop scroll gestures on catch points when scrolling up as well as when scrolling down.
- [x] **JOURNEY-FLOW-CATCH-005**: While the page is in full-motion mode and the scroll style is Scrub, the site shall let a scroll gesture move the scroll position freely between two neighboring catch points.
- [ ] **JOURNEY-FLOW-CATCH-006**: While the page is in full-motion mode, when the visitor drags the scrollbar, the site shall let the scroll position move past catch points.
- [x] **JOURNEY-FLOW-CATCH-007**: While the page is in full-motion mode, the site shall let flow's smooth scroll after a completed gate move past catch points.
- [ ] **JOURNEY-FLOW-CATCH-009**: While the page is in full-motion mode, when find-in-page moves the scroll position, the site shall let it move past catch points.
- [x] **JOURNEY-FLOW-CATCH-010**: While the page is in full-motion mode, when a wheel event arrives 80 milliseconds or more after the previous wheel event, or moves in the opposite direction from it, the site shall treat it as the start of a new scroll gesture, and otherwise as part of the current one.
- [x] **JOURNEY-FLOW-CATCH-008**: While the page is in reduced-motion mode, the site shall let scroll gestures move the scroll position past catch points.
- [x] **JOURNEY-FLOW-CATCH-011**: The site shall control the scroll style with a single setting whose value is Step or Scrub.
- [x] **JOURNEY-FLOW-CATCH-012**: The site shall ship with the scroll style set to Step.
- [x] **JOURNEY-FLOW-CATCH-013**: While the page is in full-motion mode and the scroll style is Step, when a scroll gesture's wheel or touch input adds up to 12 pixels in one direction, or the visitor presses a scrolling key, the site shall start a Step glide to the next catch point in that direction.
- [x] **JOURNEY-FLOW-CATCH-014**: While the page is in full-motion mode and the scroll style is Step, the site shall start at most one Step glide per scroll gesture.
- [x] **JOURNEY-FLOW-CATCH-015**: While the page is in full-motion mode and the scroll style is Step, the site shall not move the scroll position directly in response to wheel, touch or scrolling-key input.
- [x] **JOURNEY-FLOW-CATCH-016**: While the page is in full-motion mode and the scroll style is Step, the site shall take between 1.0 and 1.4 seconds for each Step glide.
- [x] **JOURNEY-FLOW-CATCH-020**: While the page is in full-motion mode and the scroll style is Step, the site shall move each Step glide fastest at its start and slow it to a stop at the catch point.
- [x] **JOURNEY-FLOW-CATCH-021**: While the page is in full-motion mode, the scroll style is Step, and the current scroll gesture's Step glide has finished, when a wheel event moves at least twice as far as the previous wheel event and at least 4 pixels, in the same direction, the site shall treat it as the start of a new scroll gesture.
- [x] **JOURNEY-FLOW-CATCH-022**: While the page is in full-motion mode, the site shall treat wheel or trackpad input that moves right as moving forward, exactly as if it moved down, and input that moves left as moving back, exactly as if it moved up.
- [x] **JOURNEY-FLOW-CATCH-023**: While the page is in full-motion mode, the site shall take a wheel or trackpad gesture's axis from whichever axis its input has moved further along by the time it adds up to 12 pixels, and count the rest of that gesture's input along that axis only.
- [x] **JOURNEY-FLOW-CATCH-024**: While the page is in full-motion mode, the site shall treat a touch drag that moves mainly left as moving forward and one that moves mainly right as moving back, as it treats drags that move mainly up and down.
- [x] **JOURNEY-FLOW-CATCH-025**: While the page is in full-motion mode, the site shall treat the Right arrow key as the Down arrow key and the Left arrow key as the Up arrow key.
- [x] **JOURNEY-FLOW-CATCH-026**: While the page is in full-motion mode, the site shall keep a sideways wheel, trackpad or touch gesture from taking the browser back or forward a page.
- [x] **JOURNEY-FLOW-CATCH-017**: While a Step glide or the smooth scroll after a completed gate is in progress and the scroll style is Step, when a new scroll gesture in the same direction reaches 12 pixels, the site shall continue the smooth scroll on to the catch point after the one it was heading for.
- [x] **JOURNEY-FLOW-CATCH-018**: While a Step glide or the smooth scroll after a completed gate is in progress and the scroll style is Step, when a new scroll gesture in the opposite direction reaches 12 pixels, the site shall turn the smooth scroll toward the next catch point in that direction from the current scroll position.
- [x] **JOURNEY-FLOW-CATCH-019**: While the scroll style is Step, the site shall not start or continue a Step glide past the hold point of an uncompleted Required gate.

## Presentation modes

- [x] **JOURNEY-FLOW-MODE-001**: When the page loads with JavaScript running and the visitor's device not asking for reduced motion, the site shall use full-motion mode.
- [x] **JOURNEY-FLOW-MODE-002**: When the page loads with JavaScript running and the visitor's device asking for reduced motion, the site shall use reduced-motion mode.
- [x] **JOURNEY-FLOW-MODE-003**: If the visitor's device changes its reduced-motion setting after the page has loaded, then the site shall keep the presentation mode chosen at load until the page is reloaded.
- [x] **JOURNEY-FLOW-MODE-004**: While the page is in reduced-motion mode, the site shall show each stop's finished picture, as the stop's design names it (the state its scene ends in, unless the stop names another).
- [x] **JOURNEY-FLOW-MODE-005**: While the page is in reduced-motion mode, the site shall not animate any stop's scene from the scroll position.
- [x] **JOURNEY-FLOW-MODE-006**: While the page is in the no-script presentation (JavaScript is not running, or the loader has given way to the no-script presentation), the page shall present every stop in journey order with its finished picture and all of its text.
- [x] **JOURNEY-FLOW-MODE-007**: While the page is in the no-script presentation (JavaScript is not running, or the loader has given way to the no-script presentation), the page shall show the visitor as Guest wherever a stop shows the visitor's name or masked name.
- [x] **JOURNEY-FLOW-MODE-008**: The built HTML shall contain every stop's text, including the text of every popup.

## Resizing

- [x] **JOURNEY-FLOW-RESIZE-001**: When the window is resized or the device is rotated in full-motion mode, the site shall recompute each scrubbed stop's stretch of scroll and keep the visitor at the same stop and progress value.

## Popups

"Popup control" is what opens a stop's popup: the stop's main object, or on the chat stop the ⓘ badge in the chat on the device's screen (`../journey-design.md § Each stop's main object`). Every stop from the laptop stop to the airport stop has one; the calendar and contact stops have none.

- [x] **JOURNEY-FLOW-POPUP-001**: The site shall make the popup control of each stop from the laptop stop to the airport stop a button that the Tab key can reach and that screen readers name by the role its popup describes.
- [x] **JOURNEY-FLOW-POPUP-002**: The site shall open a stop's popup only when the visitor activates that stop's popup control.
- [x] **JOURNEY-FLOW-POPUP-003**: While a popup is open, the site shall prevent the page behind it from scrolling, while letting the popup's own content scroll when it is taller than the screen.
- [x] **JOURNEY-FLOW-POPUP-004**: When the visitor opens or closes a popup, the site shall leave the scroll position and every stop's progress value unchanged.
- [x] **JOURNEY-FLOW-POPUP-005**: While a popup is open, the site shall keep keyboard focus within the popup.
- [x] **JOURNEY-FLOW-POPUP-006**: When the visitor activates a popup's close control, presses Escape, or clicks outside the popup's card, the site shall close the popup.
- [x] **JOURNEY-FLOW-POPUP-007**: When a popup closes, the site shall return keyboard focus to the popup control that opened it.
- [x] **JOURNEY-FLOW-POPUP-008**: While the page is in the no-script presentation (JavaScript is not running, or the loader has given way to the no-script presentation), the page shall let the visitor open and close each stop's popup by activating its popup control and the popup's close control.

## Loading

- [x] **JOURNEY-FLOW-LOAD-001**: While JavaScript can run and flow is not yet ready, the site shall show a loader in place of the journey.
- [x] **JOURNEY-FLOW-LOAD-002**: If JavaScript cannot run, then the site shall never show the loader.
- [x] **JOURNEY-FLOW-LOAD-003**: If flow is not ready 8 seconds after the page starts loading, then the site shall replace the loader with the no-script presentation.
- [x] **JOURNEY-FLOW-LOAD-004**: If flow's script fails to load, then the site shall replace the loader with the no-script presentation.
- [x] **JOURNEY-FLOW-LOAD-006**: When the loader has given way to the no-script presentation, the site shall keep the no-script presentation until the page is reloaded, even if flow becomes ready later.
- [ ] **JOURNEY-FLOW-LOAD-005**: The site shall replace the loader with the interactive calendar stop within 2.5 seconds of the page starting to load, measured on Lighthouse's mobile profile.

## Reloading

- [x] **JOURNEY-FLOW-RELOAD-001**: When the page loads or reloads with JavaScript running, the site shall start the visitor at the top of the page on the calendar stop with both gates uncompleted, even when the browser would restore a previous scroll position.
