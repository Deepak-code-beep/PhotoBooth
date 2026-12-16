import { BoothButton } from '../components/BoothButton';
import { ScreenShell } from '../components/ScreenShell';
import type { BoothConfig, DeliveryChannel } from '../types';

interface DeliveryPageProps {
  config: BoothConfig;
  serviceOnline: boolean;
  onSelect: (channel: DeliveryChannel) => void;
  onBack: () => void;
}

interface Option {
  channel: DeliveryChannel;
  title: string;
  detail: string;
  glyph: string;
  available: boolean;
  unavailableReason: string;
}

export function DeliveryPage({ config, serviceOnline, onSelect, onBack }: DeliveryPageProps) {
  const options: Option[] = [
    {
      channel: 'whatsapp',
      title: 'WhatsApp',
      detail: 'Send it to your phone',
      glyph: '✆',
      available: serviceOnline && config.channels.whatsapp,
      unavailableReason: 'WhatsApp delivery is not configured on this booth.'
    },
    {
      channel: 'email',
      title: 'Email',
      detail: 'Send a digital copy',
      glyph: '✉',
      available: serviceOnline && config.channels.email,
      unavailableReason: 'Email delivery is not configured on this booth.'
    },
    {
      channel: 'print',
      title: 'Hard copy',
      detail: 'Print your photo now',
      glyph: '⎙',
      available: serviceOnline && config.channels.print,
      unavailableReason: 'Printing is not available on this booth.'
    }
  ];

  return (
    <ScreenShell eyebrow="Step 4 of 4" heading="How do you want your photo?" wide>
      <div className="delivery">
        {options.map((option) => (
          <button
            key={option.channel}
            type="button"
            className={`delivery-card ${option.available ? '' : 'delivery-card--disabled'}`.trim()}
            onClick={() => option.available && onSelect(option.channel)}
            disabled={!option.available}
          >
            <span className="delivery-card__glyph" aria-hidden="true">
              {option.glyph}
            </span>
            <span className="delivery-card__title">{option.title}</span>
            <span className="delivery-card__detail">
              {option.available ? option.detail : option.unavailableReason}
            </span>
            {option.channel === 'whatsapp' && option.available && config.channels.whatsappMode === 'dev' && (
              <span className="delivery-card__flag">Test mode: no automatic delivery</span>
            )}
            {option.channel === 'print' && option.available && config.printDryRun && (
              <span className="delivery-card__flag">Dry run: nothing reaches the printer</span>
            )}
          </button>
        ))}
      </div>

      <div className="button-row">
        <BoothButton variant="ghost" onClick={onBack}>
          Back to photo
        </BoothButton>
      </div>
    </ScreenShell>
  );
}
