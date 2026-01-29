import { onChange } from "@mail/utils/common/misc";

import { _t } from "@web/core/l10n/translation";
import { registry } from "@web/core/registry";

export const MUTE_SUGGESTION_CONFIG = {
    armingDelay: 1200,
    activeDuration: 6000,
    cooldownDuration: 60000,
};
export const MUTE_SUGGESTION_ID = "discuss_call_mic_speak_while_muted";

export const callSuggestionsRegistry = registry.category("discuss.call/suggestions");

export function registerCallSuggestion(id, definition) {
    callSuggestionsRegistry.add(id, definition);
}

registerCallSuggestion("discuss_call_mic_permission_denied", {
    actionId: "mute",
    bodyText: _t("To use your microphone, allow access in your browser settings."),
    headerText: _t("No microphone access"),
    iconClass: "fa fa-microphone-slash text-warning",
    priority: 30,
    setup: ({ onSuggestionDismiss, rtc, suggestion }) => {
        suggestion.isVisible = Boolean(rtc.showMicrophonePermissionWarning);
        onChange(rtc, "showMicrophonePermissionWarning", () => {
            suggestion.isVisible = Boolean(rtc.showMicrophonePermissionWarning);
        });
        onSuggestionDismiss(() => {
            rtc.isMicrophonePermissionWarningDismissed = true;
        });
    },
});

registerCallSuggestion("discuss_call_mic_muted_by_system", {
    actionId: "mute",
    bodyText: _t("Go to your computer settings to unmute your microphone and increase its volume."),
    headerText: _t("Microphone muted by system"),
    iconClass: "fa fa-microphone-slash text-warning",
    priority: 20,
    setup: ({ rtc, suggestion }) => {
        onChange(rtc, "showMicrophoneSilentWarning", () => {
            suggestion.isVisible = Boolean(rtc.showMicrophoneSilentWarning);
        });
    },
});

registerCallSuggestion(MUTE_SUGGESTION_ID, {
    actionId: "mute",
    bodyText: _t("Your microphone is muted, unmute it to be heard."),
    headerText: _t("You seem to be talking"),
    iconClass: "fa fa-microphone-slash text-warning",
    priority: 10,
    setup: ({ onSuggestionDismiss, rtc, suggestion }) => {
        const session = rtc.selfSession;
        let timers = {};
        let dismissed = false;

        if (!session) {
            return () => {};
        }

        onSuggestionDismiss(() => {
            dismissed = true;
            cleanup();
        });

        onChange(session, ["isTalking", "is_muted"], () => {
            if (!session.is_muted) {
                cleanup();
                dismissed = false;
                return;
            }
            if (timers.cooldown || dismissed || suggestion.isVisible) {
                return;
            }
            if (
                rtc.microphonePermission === "granted" &&
                session.is_muted &&
                session.isTalking &&
                !timers.arming
            ) {
                timers.arming = setTimeout(showSuggestion, MUTE_SUGGESTION_CONFIG.armingDelay);
            } else {
                clearTimeout(timers.arming);
                timers.arming = null;
            }
        });

        function hideAndStartCooldown() {
            timers.autoHide = setTimeout(() => {
                suggestion.isVisible = false;
                timers.autoHide = null;
                timers.cooldown = setTimeout(() => {
                    timers.cooldown = null;
                }, MUTE_SUGGESTION_CONFIG.cooldownDuration);
            }, MUTE_SUGGESTION_CONFIG.activeDuration);
        }

        function showSuggestion() {
            timers.arming = null;
            suggestion.isVisible = true;
            hideAndStartCooldown();
        }

        function cleanup() {
            Object.values(timers).forEach(clearTimeout);
            timers = {};
            suggestion.isVisible = false;
        }

        return cleanup;
    },
});

export function setupCallSuggestions(store) {
    const rtc = store.env.services["discuss.rtc"];
    const suggestions = callSuggestionsRegistry.getEntries();
    const cleanupFns = [];

    for (const [id, definition] of suggestions) {
        let dismissFn = () => {};
        const suggestion = rtc.addCallSuggestion(definition.actionId, {
            bodyText: definition.bodyText,
            headerText: definition.headerText,
            iconClass: definition.iconClass,
            id,
            onDismiss: () => {
                suggestion.isVisible = false;
                dismissFn();
            },
            priority: definition.priority ?? 10,
        });

        const cleanupFn = definition.setup({
            id,
            onSuggestionDismiss: (fn) => (dismissFn = fn),
            rtc,
            store,
            suggestion,
        });

        cleanupFns.push(() => {
            cleanupFn?.();
            suggestion.isVisible = false;
        });
    }

    function cleanup() {
        for (const fn of cleanupFns) {
            fn();
        }
    }

    return cleanup;
}
