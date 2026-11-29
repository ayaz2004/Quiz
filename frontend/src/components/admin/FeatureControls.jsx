import { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { getFeatureFlags, setFeatureFlag } from '../../utils/adminApi';
import Monetization from './Monetization';

const card = 'bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6';
const errorText = (error) => error.response?.data?.message || error.message || 'Something went wrong';

const Switch = ({ checked, disabled, onChange, label }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    disabled={disabled}
    onClick={() => onChange(!checked)}
    className={`relative inline-flex h-7 w-12 flex-shrink-0 items-center rounded-full transition-colors disabled:opacity-50 ${
      checked ? 'bg-emerald-600' : 'bg-gray-300 dark:bg-gray-600'
    }`}
  >
    <span
      className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
        checked ? 'translate-x-6' : 'translate-x-1'
      }`}
    />
  </button>
);

Switch.propTypes = {
  checked: PropTypes.bool.isRequired,
  disabled: PropTypes.bool,
  onChange: PropTypes.func.isRequired,
  label: PropTypes.string.isRequired,
};

/**
 * Switches features on or off for the app and the website. "Charge for
 * features" is the master switch for paid papers, Pro plans and limits; the
 * pricing tools below it only take effect while it is on.
 */
const FeatureControls = ({ onSuccess, onError }) => {
  const [features, setFeatures] = useState(null);
  const [saving, setSaving] = useState(null);
  const [showPricing, setShowPricing] = useState(false);

  useEffect(() => {
    getFeatureFlags()
      .then((res) => setFeatures(res.data.features))
      .catch((error) => onError(errorText(error)));
  }, []);

  const toggle = async (feature, enabled) => {
    if (
      feature.key === 'monetization' &&
      enabled &&
      !window.confirm(
        'Turn on charging? Paid papers will be locked again, and Pro plans and free-plan limits will apply in the app and on the website.'
      )
    ) {
      return;
    }
    try {
      setSaving(feature.key);
      const res = await setFeatureFlag(feature.key, enabled);
      setFeatures(res.data.features);
      onSuccess(`${feature.label}: ${enabled ? 'on' : 'off'}. Apps pick this up within a minute.`);
    } catch (error) {
      onError(errorText(error));
    } finally {
      setSaving(null);
    }
  };

  if (!features) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
      </div>
    );
  }

  const charging = features.find((f) => f.key === 'monetization')?.enabled ?? false;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-1">Feature controls</h2>
        <p className="text-gray-600 dark:text-gray-400">
          Turn features on or off for everyone, in the app and on the website.
        </p>
      </div>

      <div className={`${card} divide-y divide-gray-100 dark:divide-gray-700 !py-2`}>
        {features.map((f) => (
          <div key={f.key} className="flex items-center gap-4 py-4">
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-gray-900 dark:text-white">{f.label}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">{f.description}</p>
            </div>
            <Switch
              checked={f.enabled}
              disabled={saving === f.key}
              label={f.label}
              onChange={(enabled) => toggle(f, enabled)}
            />
          </div>
        ))}
      </div>

      <div className={card}>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">Pricing</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {charging
                ? 'Charging is on: free-plan limits, Pro users and paid papers apply now.'
                : 'Charging is off, so everything is free. Set limits and Pro users here in advance; they apply once "Charge for features" is on.'}
            </p>
          </div>
          {!charging && (
            <button
              type="button"
              onClick={() => setShowPricing((v) => !v)}
              className="px-4 py-2 border border-emerald-600 text-emerald-700 dark:text-emerald-400 font-semibold rounded-lg text-sm"
            >
              {showPricing ? 'Hide pricing tools' : 'Show pricing tools'}
            </button>
          )}
        </div>
      </div>

      {(charging || showPricing) && <Monetization onSuccess={onSuccess} onError={onError} />}
    </div>
  );
};

FeatureControls.propTypes = {
  onSuccess: PropTypes.func.isRequired,
  onError: PropTypes.func.isRequired,
};

export default FeatureControls;
