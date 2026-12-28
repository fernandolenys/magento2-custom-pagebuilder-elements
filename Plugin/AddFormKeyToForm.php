<?php
/**
 * Copyright ©  All rights reserved.
 * See COPYING.txt for license details.
 */
declare(strict_types=1);

namespace Lenys\PageBuilderElements\Plugin;

use Magento\Framework\Data\Form\FormKey;
use Magento\Framework\Url\HostChecker;
use Magento\PageBuilder\Model\Filter\Template;

/**
 * Adds the form key to the "lenys_form" content types that are posted to the store itself.
 *
 * Forms sent to other hosts are skipped, otherwise the visitor form key would be exposed to them.
 */
class AddFormKeyToForm
{
    private const CONTENT_TYPE = 'data-content-type="lenys_form"';

    private const FORM_TAG_PATTERN = '/<form\b(?:"[^"]*"|\'[^\']*\'|[^>"\'])*>/i';

    /**
     * @param FormKey $formKey
     * @param HostChecker $hostChecker
     */
    public function __construct(
        private readonly FormKey $formKey,
        private readonly HostChecker $hostChecker
    ) {
    }

    /**
     * Add the hidden form key input right after the opening tag of each form that needs it
     *
     * @param Template $subject
     * @param string $result
     * @return string
     * @SuppressWarnings(PHPMD.UnusedFormalParameter)
     */
    public function afterFilter(Template $subject, string $result): string
    {
        if (!str_contains($result, self::CONTENT_TYPE)) {
            return $result;
        }

        return preg_replace_callback(
            self::FORM_TAG_PATTERN,
            function (array $matches) use ($result): string {
                [$tag, $offset] = $matches[0];

                if (!$this->isFormKeyRequired($tag) || $this->hasFormKey($result, $offset)) {
                    return $tag;
                }

                return $tag . '<input name="form_key" type="hidden" value="' . $this->formKey->getFormKey() . '" />';
            },
            $result,
            -1,
            $count,
            PREG_OFFSET_CAPTURE
        ) ?? $result;
    }

    /**
     * Only forms of this module that use POST and target the store need the form key
     *
     * @param string $tag
     * @return bool
     */
    private function isFormKeyRequired(string $tag): bool
    {
        return str_contains($tag, self::CONTENT_TYPE)
            && strtolower($this->getAttribute($tag, 'method')) === 'post'
            && $this->isStoreUrl($this->getAttribute($tag, 'action'));
    }

    /**
     * The content may be filtered more than once, or already have a form key added by the user
     *
     * @param string $html
     * @param int $offset
     * @return bool
     */
    private function hasFormKey(string $html, int $offset): bool
    {
        $end = stripos($html, '</form>', $offset);
        $form = $end === false ? substr($html, $offset) : substr($html, $offset, $end - $offset);

        return (bool) preg_match('/\bname=["\']?form_key\b/i', $form);
    }

    /**
     * Check if the URL is relative or belongs to one of the store domains
     *
     * @param string $url
     * @return bool
     */
    private function isStoreUrl(string $url): bool
    {
        if (parse_url($url, PHP_URL_HOST)) {
            return $this->hostChecker->isOwnOrigin($url);
        }

        // Without a host only relative URLs are safe: browsers read "/\host" and "///host" as external URLs
        return !preg_match('~^(?:[\\\\/]{2}|[a-z][a-z0-9+.-]*:)~i', $url);
    }

    /**
     * Get the decoded value of an attribute from an HTML tag
     *
     * @param string $tag
     * @param string $name
     * @return string
     */
    private function getAttribute(string $tag, string $name): string
    {
        if (!preg_match('/\s' . $name . '=(?:"([^"]*)"|\'([^\']*)\')/i', $tag, $matches)) {
            return '';
        }

        return trim(html_entity_decode($matches[2] ?? $matches[1], ENT_QUOTES | ENT_HTML5));
    }
}
