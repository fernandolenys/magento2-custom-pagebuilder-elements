define(['underscore'], function (_) {
    'use strict';

    var SEPARATOR = '|',
        PLACEHOLDER_CLASS = 'lenys-placeholder';

    /**
     * Convert the options text ("value|Label" or "Label", one per line) to objects
     *
     * @param {String} text
     * @returns {Array}
     */
    function parse(text) {
        return _.compact((text || '').split(/\r?\n/).map(function (line) {
            var index = line.indexOf(SEPARATOR),
                label = line.slice(index + 1).trim();

            return label && {
                value: index === -1 ? label : line.slice(0, index).trim(),
                label: label
            };
        }));
    }

    /**
     * Converts the options text to the option tags of a select, and vice versa
     *
     * @returns {SelectOptions}
     */
    function SelectOptions() {}

    /**
     * Convert the option tags to the options text
     *
     * @param {String} html
     * @returns {String}
     */
    SelectOptions.prototype.fromDom = function (html) {
        var select = document.createElement('select');

        select.innerHTML = html;

        return _.reject(select.options, function (option) {
            return option.classList.contains(PLACEHOLDER_CLASS);
        }).map(function (option) {
            var value = option.getAttribute('value'),
                label = option.text;

            return value === label ? label : value + SEPARATOR + label;
        }).join('\n');
    };

    /**
     * Convert the options text to option tags, including the placeholder and the default value
     *
     * @param {String} name
     * @param {Object} data
     * @returns {String}
     */
    SelectOptions.prototype.toDom = function (name, data) {
        var placeholder = data['field_placeholder'],
            html = placeholder ?
                '<option value="" class="' + PLACEHOLDER_CLASS + '">' + _.escape(placeholder) + '</option>' : '';

        return html + parse(data[name]).map(function (option) {
            var selected = data['field_value'] && option.value === data['field_value'].trim();

            return '<option value="' + _.escape(option.value) + '"' + (selected ? ' selected="selected"' : '') + '>' +
                _.escape(option.label) + '</option>';
        }).join('');
    };

    return SelectOptions;
});
