from odoo.addons.mass_mailing.tests.common import MassMailCommon
from odoo.fields import Command
from odoo.tests.common import tagged, users


@tagged("mass_mailing")
class TestWebsiteMassMailing(MassMailCommon):

    @classmethod
    def setUpClass(cls):
        super().setUpClass()
        cls.user_marketing.write({'company_ids': [Command.link(cls.company_2.id)]})
        cls.env['website'].create([
            {
                'name': 'Website A',
                'company_id': cls.company_admin.id,
                'domain': 'http://website-a.test',
            },
            {
                'name': 'Website B',
                'company_id': cls.company_2.id,
                'domain': 'http://website-b.test',
            },
        ])
        cls.env['ir.config_parameter'].sudo().set_param('web.base.url', 'http://website-a.test')
        cls.test_contact_a, cls.test_contact_b = cls.env['res.partner'].create([
            {
                'name': 'Test Recipient A',
                'email': 'test.recipient.a@example.com',
                'company_id': cls.company_admin.id,
            },
            {
                'name': 'Test Recipient B',
                'email': 'test.recipient.b@example.com',
                'company_id': cls.company_2.id,
            },
        ])

    @users('user_marketing')
    def test_mailing_unsubscribe_url_multi_company_partner(self):
        """ Each recipient's links must use the host of the website resolved
        from its own company, regardless of web.base.url: the unsubscribe, view
        and tracking URLs all stay on the recipient's website. """
        test_mailing = self.env['mailing.mailing'].create({
            'body_html': """
<p>Hello <t t-out="object.name"/>
    <a href="/unsubscribe_from_list">UNSUBSCRIBE</a>
    <a href="/view">VIEW</a>
</p>""",
            'mailing_model_id': self.env['ir.model']._get('res.partner').id,
            'mailing_domain': [('id', 'in', (self.test_contact_a + self.test_contact_b).ids)],
            'mailing_type': 'mail',
            'name': 'TestMailing',
            'subject': 'Test for {{ object.name }}',
        })

        with self.mock_mail_gateway(mail_unlink_sent=False):
            test_mailing.action_send_mail()

        for contact, expected_base_url, unexpected_base_url in (
            (self.test_contact_a, 'http://website-a.test', 'http://website-b.test'),
            (self.test_contact_b, 'http://website-b.test', 'http://website-a.test'),
        ):
            # rendered body, before the placeholder links are substituted
            new_mail = self._find_mail_mail_wrecord(contact)
            self.assertIn(f'{expected_base_url}/unsubscribe_from_list', new_mail.body)
            self.assertIn(f'{expected_base_url}/view', new_mail.body)

            # outgoing email, after substitution
            email = self._find_sent_mail_wemail(contact.email_formatted)
            self.assertNotIn('/unsubscribe_from_list', email['body'])
            self.assertNotIn(unexpected_base_url, email['body'])
            self.assertIn(f'{expected_base_url}/mailing/{test_mailing.id}/confirm_unsubscribe', email['body'])
            self.assertIn(f'{expected_base_url}/mailing/{test_mailing.id}/view?', email['body'])
            self.assertIn(f'{expected_base_url}/mail/track/', email['body'])
            self.assertIn(
                f'{expected_base_url}/mailing/{test_mailing.id}/unsubscribe_oneclick',
                email['headers']['List-Unsubscribe'],
            )
