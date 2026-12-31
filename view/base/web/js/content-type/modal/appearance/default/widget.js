define([
    'jquery',
    'underscore',
    'Magento_PageBuilder/js/events',
    'Magento_Ui/js/modal/modal'
], function ($, _, events) {
    'use strict';

    /**
     * Turns the content type into a Magento modal opened by its button
     *
     * @param {Object} config
     * @param {HTMLElement} element
     */
    return function (config, element) {
        var $element = $(element),
            $button = $element.find('> .lenys-modal-trigger > button'),
            $content = $element.find('> .lenys-modal-content'),
            autoOpenTimer;

        if (!$content.length) {
            return;
        }

        // The widget moves the content to the modals wrapper, at the end of the body
        $content.modal({
            type: $element.attr('data-modal-type') === 'slide' ? 'slide' : 'popup',
            // The modal template does not escape the title
            title: _.escape($element.attr('data-modal-title') || ''),
            modalClass: 'lenys-modal',
            responsive: true,
            innerScroll: true,
            buttons: [],

            /**
             * Let the inner content types, such as sliders, recalculate their size
             */
            opened: function () {
                events.trigger('contentType:redrawAfter', {
                    element: $content[0]
                });
            }
        });

        $button.attr('aria-haspopup', 'dialog').on('click', function () {
            clearTimeout(autoOpenTimer);
            $content.modal('openModal');
        });

        // This widget also runs on the Page Builder stage, in the preview of blocks
        if ($element.attr('data-auto-open') === 'true' && !$element.closest('.pagebuilder-content-type').length) {
            autoOpenTimer = setTimeout(function () {
                // Respect the content types hidden by the "Hide" option
                if ($element.is(':visible')) {
                    $content.modal('openModal');
                }
            }, (parseFloat($element.attr('data-auto-open-delay')) || 0) * 1000);
        }
    };
});
