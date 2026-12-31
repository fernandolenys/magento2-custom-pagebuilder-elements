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
            $content = $element.find('> .lenys-modal-content');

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
            $content.modal('openModal');
        });
    };
});
