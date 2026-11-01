const { Command } = require('@sapphire/framework');

class Withdraw extends Command {
    constructor(context, options) {
        super(context, {
            ...options, 
            name: 'withdraw',
            aliases: [],
            description: 'Withdraw money from your bank account.',
            detailedDescription: {
                'Command Forms and Arguments': 'n.withdraw [amount]'
            }
        });
    }

    registerApplicationCommands(registry) {
        registry.registerChatInputCommand((builder) =>
        builder
        .setName('withdraw')
        .setDescription('Withdraw money from your bank account.')
        .addStringOption((option) =>
            option
                .setName('amount')
                .setDescription('The amount of credits to withdraw')
                .setRequired(true)
        )
    )};

    async withdraw(messageOrInteraction, amount) {
        try {
            const member = messageOrInteraction.member;
            const profile = await this.container.models.get('profile').findById(member.id);

            if (!profile || profile.data.economy.wallet === null) {
                return this.container.utils.sendError(messageOrInteraction.channel, `You don't have a wallet yet! To create one, run **\`${this.container.prefix}register\`**.`)
            };

            if (profile.data.economy.bank === null) {
                return this.container.utils.sendError(messageOrInteraction.channel, `You don't have a bank account yet! To create one, run **\`${this.container.prefix}bank\`**.`)
            };

            if (amount.toLowerCase() === 'all') {
                amount = Math.floor(profile.data.economy.bank);
            } else {
                amount = Math.round(amount.split(', ')).join('');
            };

            if (amount < 100) {
                return this.sendError(messageOrInteraction.channel, 'You must deposit at least 100 credits.');
            };

            if (amount > profile.data.economy.bank) {
                return this.sendError(messageOrInteraction.channel, 'You don\'t have enough credits to proceed with this transaction.');
            };

            profile.data.economy.wallet = profile.data.economy.wallet + Math.floor(amount);
            profile.data.economy.bank = profile.data.economy.bank - amount;

            return profile.save().then(() => this.container.utils.sendSuccess(messageOrInteraction.channel, `Successfully withdrew ${amount} credits from your bank account.`));
        } catch (err) {
            return this.container.utils.sendError(messageOrInteraction.channel, `An error occurred: \`\`\`${err}\`\`\``);
        }
    }

    async messageRun(message, args) {
        const amount = await args.pick('string').catch(() => null)
        this.withdraw(message, amount);
    };

    async chatInputRun(interaction) {
        const amount = interaction.options.getString('amount');
        await interaction.deferReply();
        this.withdraw(interaction, amount);
    };
};

module.exports = { Withdraw };