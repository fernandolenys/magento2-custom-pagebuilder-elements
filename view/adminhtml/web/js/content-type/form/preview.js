define([
    'Magento_PageBuilder/js/content-type-menu/hide-show-option',
    'Magento_PageBuilder/js/content-type/preview-collection'
], function (HideShowOption, PreviewCollection) {
    'use strict';

    /**
     * Preview component of the form container
     *
     * @returns {Preview}
     */
    function Preview() {
        return PreviewCollection.apply(this, arguments) || this;
    }

    Preview.prototype = Object.create(PreviewCollection.prototype);
    Preview.prototype.constructor = Preview;

    /**
     * Get the background image according to the current viewport
     *
     * @returns {String}
     */
    Preview.prototype.getBackgroundImage = function () {
        var mobileImage = this.contentType.dataStore.get('mobile_image') || [],
            desktopImage = this.contentType.dataStore.get('background_image') || [],
            image = this.viewport() === 'mobile' && mobileImage.length ? mobileImage : desktopImage;

        return image.length ? 'url("' + image[0].url + '")' : 'none';
    };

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
