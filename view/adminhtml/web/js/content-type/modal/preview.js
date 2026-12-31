define([
    'Magento_PageBuilder/js/content-type-menu/hide-show-option',
    'Magento_PageBuilder/js/content-type/preview-collection'
], function (HideShowOption, PreviewCollection) {
    'use strict';

    /**
     * Preview component of the modal container
     *
     * @returns {Preview}
     */
    function Preview() {
        return PreviewCollection.apply(this, arguments) || this;
    }

    Preview.prototype = Object.create(PreviewCollection.prototype);
    Preview.prototype.constructor = Preview;

    /**
     * Add the hide/show option to the default options
     *
     * @returns {Object}
     */
    Preview.prototype.retrieveOptions = function () {
        var options = PreviewCollection.prototype.retrieveOptions.call(this);

        options.hideShow = new HideShowOption({
            preview: this,
            icon: HideShowOption.showIcon,
            title: HideShowOption.showText,
            action: this.onOptionVisibilityToggle,
            classes: ['hide-show-content-type'],
            sort: 40
        });

        return options;
    };

    return Preview;
});
