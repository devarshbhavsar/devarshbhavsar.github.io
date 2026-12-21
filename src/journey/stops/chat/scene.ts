// Chat stop scene. Placeholder until the chat stop is designed.
import { placeholderScene } from '../../placeholder-scene';
import content from '../../../content/stops.json';

export const scene = placeholderScene((section, { visitor, complete }) => {
  const input = section.querySelector<HTMLInputElement>('[data-chat-name]')!;
  const message = section.querySelector<HTMLElement>('[data-chat-message]')!;

  const submit = () => {
    const result = visitor.submitName(input.value);
    if (result.ok) {
      message.textContent = '';
      complete();
    } else {
      message.textContent = content.ui.rejected[result.rule];
    }
  };

  section.querySelector('[data-chat-submit]')!.addEventListener('click', submit);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      submit();
    }
  });
  section.querySelector('[data-chat-guest]')!.addEventListener('click', () => {
    message.textContent = '';
    visitor.chooseGuest();
    complete();
  });
});
